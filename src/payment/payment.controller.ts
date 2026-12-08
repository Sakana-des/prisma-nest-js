
import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  ParseIntPipe,
  UploadedFile,
  UseInterceptors,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';

import { PaymentService } from './payment.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    role: string;
  };
}

@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // Customer upload bukti pembayaran
  @Post(':billingId/upload')
  @Roles('CUSTOMER')
  @UseInterceptors(FileInterceptor('file'))
  uploadProof(
    @Param('billingId', ParseIntPipe) billingId: number,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.paymentService.uploadProof(
      billingId,
      req.user.userId,
      file,
    );
  }

  // Admin melihat semua pembayaran
  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.paymentService.findAll();
  }

  // Admin melihat detail pembayaran
  @Get(':id')
  @Roles('ADMIN')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.findOne(id);
  }

  // Admin menyetujui pembayaran
  @Patch(':id/approve')
  @Roles('ADMIN')
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.paymentService.approve(id, req.user.userId);
  }

  // Admin menolak pembayaran
  @Patch(':id/reject')
  @Roles('ADMIN')
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.paymentService.reject(id, req.user.userId);
  }
}
