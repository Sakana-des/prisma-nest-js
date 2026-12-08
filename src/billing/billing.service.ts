
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBillingDto } from './dto/create-billing.dto.js';
import { UpdateBillingDto } from './dto/update-billing.dto.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class BillingService {
  constructor(private prisma: PrismaService) {}

  // ADMIN: Create
  async create(dto: CreateBillingDto) {
    const account = await this.prisma.electricityAccount.findUnique({
      where: { id: dto.electricityAccountId },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    if (dto.currentMeter < dto.previousMeter) {
      throw new BadRequestException('Current meter cannot be lower');
    }

    const consumption = dto.currentMeter - dto.previousMeter;
    const amount = consumption * dto.tariffPerKwh;

    try {
      return await this.prisma.billing.create({
        data: {
          ...dto,
          consumption,
          amount,
          dueDate: new Date(dto.dueDate),
          status: dto.status ?? 'UNPAID',
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Billing already exists');
      }
      throw error;
    }
  }

  // ADMIN: Read All
  findAll() {
    return this.prisma.billing.findMany({
      include: { account: true },
    });
  }

  // ADMIN: Read One
  async findOne(id: number) {
    const billing = await this.prisma.billing.findUnique({
      where: { id },
      include: { account: true },
    });

    if (!billing) {
      throw new NotFoundException('Billing not found');
    }

    return billing;
  }

  // CUSTOMER: Read My Billing
  findMyBillings(userId: number) {
    return this.prisma.billing.findMany({
      where: {
        account: { userId },
      },
      include: { account: true },
    });
  }

  // ADMIN: Update
  async update(id: number, dto: UpdateBillingDto) {
    const billing = await this.findOne(id);

    const previousMeter = dto.previousMeter ?? billing.previousMeter;
    const currentMeter = dto.currentMeter ?? billing.currentMeter;
    const tariffPerKwh = dto.tariffPerKwh ?? billing.tariffPerKwh;

    if (currentMeter < previousMeter) {
      throw new BadRequestException('Current meter cannot be lower');
    }

    const consumption = currentMeter - previousMeter;
    const amount = consumption * tariffPerKwh;

    return this.prisma.billing.update({
      where: { id },
      data: {
        ...dto,
        previousMeter,
        currentMeter,
        tariffPerKwh,
        consumption,
        amount,
        ...(dto.dueDate && { dueDate: new Date(dto.dueDate) }),
      },
    });
  }

  // ADMIN: Delete
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.billing.delete({
      where: { id },
    });
  }
}
