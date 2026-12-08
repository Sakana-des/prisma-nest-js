import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateElectricityServiceDto } from './dto/create-electricity-service.dto.js';
import { UpdateElectricityServiceDto } from './dto/update-electricity-service.dto.js';

@Injectable()
export class ElectricityServicesService {
  constructor(private readonly prisma: PrismaService) {}

  // Admin: melihat semua layanan
  async findAll() {
    return this.prisma.electricityService.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // Customer: melihat layanan aktif
  async findActive() {
    return this.prisma.electricityService.findMany({
      where: { isActive: true },
      orderBy: { powerVa: 'asc' },
    });
  }

  // Admin: melihat detail layanan
  async findOne(id: number) {
    const service = await this.prisma.electricityService.findUnique({
      where: { id },
    });

    if (!service) {
      throw new NotFoundException('Layanan listrik tidak ditemukan');
    }

    return service;
  }

  // Admin: membuat layanan
  async create(dto: CreateElectricityServiceDto) {
    const existing = await this.prisma.electricityService.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new ConflictException('Code layanan sudah digunakan');
    }

    return this.prisma.electricityService.create({
    data: {
    code: dto.code,
    name: dto.name,
    data: dto.data,
    powerVa: dto.power_va,
    pricePerKwh: dto.price_per_kwh,
    isActive: dto.is_active ?? true,
    },
    });
  }

  // Admin: mengubah layanan
  async update(id: number, dto: UpdateElectricityServiceDto) {
    await this.findOne(id);

    if (dto.code) {
      const existing = await this.prisma.electricityService.findFirst({
        where: {
          code: dto.code,
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictException('Code layanan sudah digunakan');
      }
    }

    return this.prisma.electricityService.update({
      where: { id },
      data: dto,
    });
  }

  // Admin: menghapus layanan
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.electricityService.delete({
      where: { id },
    });
  }
}