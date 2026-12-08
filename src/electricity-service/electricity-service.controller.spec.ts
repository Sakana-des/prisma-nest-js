import { Test, TestingModule } from '@nestjs/testing';
import { ElectricityServiceController } from './electricity-service.controller.js';
import { ElectricityServiceService } from './electricity-service.service.js';

describe('ElectricityServiceController', () => {
  let controller: ElectricityServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ElectricityServiceController],
      providers: [ElectricityServiceService],
    }).compile();

    controller = module.get<ElectricityServiceController>(ElectricityServiceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
