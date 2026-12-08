import { Test, TestingModule } from '@nestjs/testing';
import { ElectricityServicesService } from './electricity-service.service.js';

describe('ElectricityServiceService', () => {
  let service: ElectricityServicesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ElectricityServicesService],
    }).compile();

    service = module.get<ElectricityServicesService>(ElectricityServicesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
