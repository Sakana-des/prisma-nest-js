
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UploadService } from '../upload/upload.service.js';

@Injectable()
export class PaymentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  // Customer upload bukti pembayaran
  async uploadProof(
    billingId: number,
    userId: number,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Payment proof is required');
    }

    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'application/pdf',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'File must be JPG, PNG, or PDF',
      );
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      throw new BadRequestException('Maximum file size is 5MB');
    }

    const billing = await this.prisma.billing.findFirst({
      where: {
        id: billingId,
        account: {
          userId,
        },
      },
      include: {
        payment: true,
      },
    });

    if (!billing) {
      throw new NotFoundException('Billing not found');
    }

    if (billing.status !== 'UNPAID') {
      throw new BadRequestException(
        'Billing is not available for payment',
      );
    }

    if (
      billing.payment &&
      billing.payment.status !== 'REJECTED'
    ) {
      throw new BadRequestException(
        'Payment has already been submitted',
      );
    }

    const uploaded = await this.uploadService.uploadFile(
      file,
      'payment',
    );

    try {
      return await this.prisma.$transaction(async (tx) => {
        let payment;

        if (billing.payment) {
          // Upload ulang setelah pembayaran ditolak
          payment = await tx.payment.update({
            where: {
              id: billing.payment.id,
            },
            data: {
              paymentProof: uploaded.url,
              status: 'PENDING',
              verifiedBy: null,
              verifiedAt: null,
            },
          });
        } else {
          // Pembayaran pertama
          payment = await tx.payment.create({
            data: {
              billingId,
              paymentProof: uploaded.url,
              status: 'PENDING',
            },
          });
        }

        await tx.billing.update({
          where: {
            id: billingId,
          },
          data: {
            status: 'WAITING_VERIFICATION',
          },
        });

        return payment;
      });
    } catch (error) {
      await this.uploadService.deleteFile(uploaded.path);
      throw error;
    }
  }

  // Admin melihat semua pembayaran
  async findAll() {
    return this.prisma.payment.findMany({
      include: {
        billing: {
          include: {
            account: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Admin melihat detail pembayaran
  async findOne(id: number) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        billing: {
          include: {
            account: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return {
      ...payment,
      proofUrl: payment.paymentProof,
    };
  }

  // Admin menyetujui pembayaran
  async approve(id: number, adminId: number) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException(
        'Payment is not waiting for verification',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id },
        data: {
          status: 'APPROVED',
          verifiedBy: adminId,
          verifiedAt: new Date(),
        },
      });

      await tx.billing.update({
        where: { id: payment.billingId },
        data: {
          status: 'PAID',
        },
      });

      return updatedPayment;
    });
  }

  // Admin menolak pembayaran
  async reject(id: number, adminId: number) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException(
        'Payment is not waiting for verification',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id },
        data: {
          status: 'REJECTED',
          verifiedBy: adminId,
          verifiedAt: new Date(),
        },
      });

      await tx.billing.update({
        where: { id: payment.billingId },
        data: {
          status: 'UNPAID',
        },
      });

      return updatedPayment;
    });
  }
}
