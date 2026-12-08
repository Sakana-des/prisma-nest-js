
import {
  Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, UseGuards, Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { ElectricityAccountService } from './electricity-account.service.js';
import { CreateElectricityAccountDto } from './dto/create-electricity-account.dto.js';
import { UpdateElectricityAccountDto } from './dto/update-electricity-account.dto.js';
import { JwtAuthGuard, Roles } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';


interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    role: string;
  };
}

@Controller('electricity-accounts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ElectricityAccountController {
  constructor(
    private readonly electricityAccountService: ElectricityAccountService,
  ) { }

  // Customer membuat akun listrik
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateElectricityAccountDto,
  ) {
    return this.electricityAccountService.create(req.user.userId, dto);
  }

  // Admin melihat semua akun
  @Get()
  @Roles('ADMIN') 
  findAll() {
    return this.electricityAccountService.findAll();
  }

  // Customer melihat akun miliknya
  @Get('me')
  @Roles('CUSTOMER')
  findMyAccounts(@Req() req: AuthenticatedRequest) {
    return this.electricityAccountService.findMyAccounts(req.user.userId);
  }

  // Admin melihat detail akun
  @Get(':id')
  @Roles('ADMIN')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.electricityAccountService.findOne(id);
  }

  // Admin mengubah akun
  @Patch(':id')
  @Roles('ADMIN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateElectricityAccountDto,
  ) {
    return this.electricityAccountService.update(id, dto);
  }

  // Admin menghapus akun
  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.electricityAccountService.remove(id);
  }
}
