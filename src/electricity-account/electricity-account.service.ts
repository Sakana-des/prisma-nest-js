
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateElectricityAccountDto } from './dto/create-electricity-account.dto.js';
import { UpdateElectricityAccountDto } from './dto/update-electricity-account.dto.js';

@Injectable()
export class ElectricityAccountService {
  constructor(private readonly prisma: PrismaService) {}

  // Customer mendaftarkan akun listrik
  async create(userId: number, dto: CreateElectricityAccountDto) {
    const service = await this.prisma.electricityService.findFirst({
      where: { id: dto.electricityServiceId, isActive: true },
    });

    if (!service) {
      throw new NotFoundException('Electricity service not found or inactive');
    }

    const duplicated = await this.prisma.electricityAccount.findUnique({
      where: { customerNumber: dto.customerNumber },
    });

    if (duplicated) {
      throw new ConflictException('Customer number already registered');
    }

    const account = await this.prisma.electricityAccount.create({
      data: {
        user: { connect: { id: userId } },
        service: { connect: { id: dto.electricityServiceId } },
        customerNumber: dto.customerNumber,
        customerName: dto.customerName,
        address: dto.address,
        status: 'ACTIVE',
      },
      include: { service: true },
    });

    return {
      message: 'Electricity account created successfully',
      data: account,
    };
  }

  // Admin melihat semua akun
  async findAll() {
    const accounts = await this.prisma.electricityAccount.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        service: true,
      },
    });

    return {
      message: 'Electricity accounts retrieved successfully',
      data: accounts,
    };
  }

  // Customer melihat akun miliknya
  async findMyAccounts(userId: number) {
    const accounts = await this.prisma.electricityAccount.findMany({
      where: { userId },
      include: { service: true },
    });

    return {
      message: 'Your electricity accounts retrieved successfully',
      data: accounts,
    };
  }

  // Detail akun
  async findOne(id: number) {
    const account = await this.prisma.electricityAccount.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        service: true,
      },
    });

    if (!account) {
      throw new NotFoundException('Electricity account not found');
    }

    return {
      message: 'Electricity account retrieved successfully',
      data: account,
    };
  }

  // Update akun
  async update(id: number, dto: UpdateElectricityAccountDto) {
    const account = await this.prisma.electricityAccount.findUnique({
      where: { id },
    });

    if (!account) {
      throw new NotFoundException('Electricity account not found');
    }

    if (dto.electricityServiceId !== undefined) {
      const service = await this.prisma.electricityService.findFirst({
        where: { id: dto.electricityServiceId, isActive: true },
      });

      if (!service) {
        throw new NotFoundException('Electricity service not found or inactive');
      }
    }

    if (dto.customerNumber !== undefined) {
      const duplicated = await this.prisma.electricityAccount.findFirst({
        where: { customerNumber: dto.customerNumber, NOT: { id } },
      });

      if (duplicated) {
        throw new ConflictException('Customer number already registered');
      }
    }

    const updatedAccount = await this.prisma.electricityAccount.update({
      where: { id },
      data: { ...dto },
      include: { service: true },
    });

    return {
      message: 'Electricity account updated successfully',
      data: updatedAccount,
    };
  }

  // Hapus akun
  async remove(id: number) {
    const account = await this.prisma.electricityAccount.findUnique({
      where: { id },
    });

    if (!account) {
      throw new NotFoundException('Electricity account not found');
    }

    const deletedAccount = await this.prisma.electricityAccount.delete({
      where: { id },
    });

    return {
      message: 'Electricity account deleted successfully',
      data: deletedAccount,
    };
  }
}
