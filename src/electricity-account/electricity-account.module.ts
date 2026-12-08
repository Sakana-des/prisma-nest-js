import { Module } from '@nestjs/common';
import { ElectricityAccountController } from './electricity-account.controller.js';
import { ElectricityAccountService } from './electricity-account.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Module({
  controllers: [ElectricityAccountController],
  providers: [ElectricityAccountService, PrismaService],
  exports: [ElectricityAccountService],
})
export class ElectricityAccountModule {}