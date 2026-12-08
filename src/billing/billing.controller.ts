
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { BillingService } from './billing.service.js';
import { CreateBillingDto } from './dto/create-billing.dto.js';
import { UpdateBillingDto } from './dto/update-billing.dto.js';

import {
  JwtAuthGuard,
  Roles,
} from '../auth/guards/jwt-auth.guard.js';

import { RolesGuard } from '../auth/guards/roles.guard.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: string;
  };
}

@Controller('billing')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
  ) {}

  // ADMIN: Membuat billing
  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateBillingDto) {
    return this.billingService.create(dto);
  }

  // ADMIN: Melihat semua billing
  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.billingService.findAll();
  }

  // CUSTOMER: Melihat billing miliknya
  @Get('me')
  @Roles('CUSTOMER')
  findMyBillings(@Req() req: AuthenticatedRequest) {
    return this.billingService.findMyBillings(req.user.id);
  }

  // ADMIN: Melihat billing berdasarkan ID
  @Get(':id')
  @Roles('ADMIN')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.findOne(id);
  }

  // ADMIN: Mengubah billing
  @Patch(':id')
  @Roles('ADMIN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBillingDto,
  ) {
    return this.billingService.update(id, dto);
  }

  // ADMIN: Menghapus billing
  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.remove(id);
  }
}
