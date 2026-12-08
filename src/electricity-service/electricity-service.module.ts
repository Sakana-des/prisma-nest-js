  import { Module } from '@nestjs/common';
import { ElectricityServicesService } from './electricity-service.service.js';
import { ElectricityServicesController } from './electricity-service.controller.js';

@Module({
  controllers: [ElectricityServicesController],
  providers: [ElectricityServicesService],
})
export class ElectricityServiceModule {}
