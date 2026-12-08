import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller.js';
import { PaymentService } from './payment.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UploadModule } from '../upload/upload.module.js';

@Module({
  imports: [PrismaModule, UploadModule],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}