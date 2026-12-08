import { Test, TestingModule } from '@nestjs/testing';
import { ElectricityAccountService } from './electricity-account.service.js';

describe('ElectricityAccountService', () => {
  let service: ElectricityAccountService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ElectricityAccountService],
    }).compile();

    service = module.get<ElectricityAccountService>(ElectricityAccountService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
