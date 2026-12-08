import {Controller,Get,Post,Patch,Delete,Body,Param,ParseIntPipe,UseGuards,} from '@nestjs/common';
import { CreateElectricityServiceDto } from './dto/create-electricity-service.dto.js';
import { UpdateElectricityServiceDto } from './dto/update-electricity-service.dto.js';
import { JwtAuthGuard, Roles } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { ElectricityServicesService } from './electricity-service.service.js';


@Controller('electricity-services')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ElectricityServicesController {
  constructor(
    private readonly electricityServicesService: ElectricityServicesService,
  ) {}

  // Admin & Customer: melihat layanan aktif
  @Get('active')
  @Roles('ADMIN', 'CUSTOMER')
  findActive() {
    return this.electricityServicesService.findActive();
  }

  // Admin: melihat semua layanan
  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.electricityServicesService.findAll();
  }

  // Admin: melihat detail layanan
  @Get(':id')
  @Roles('ADMIN')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.electricityServicesService.findOne(id);
  }

  // Admin: membuat layanan
  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateElectricityServiceDto) {
    return this.electricityServicesService.create(dto);
  }

  // Admin: mengubah layanan
  @Patch(':id')
  @Roles('ADMIN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateElectricityServiceDto,
  ) {
    return this.electricityServicesService.update(id, dto);
  }

  // Admin: menghapus layanan
  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.electricityServicesService.remove(id);
  }
}