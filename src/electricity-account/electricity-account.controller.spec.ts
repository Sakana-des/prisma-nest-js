import { Test, TestingModule } from '@nestjs/testing';
import { ElectricityAccountController } from './electricity-account.controller.js';
import { ElectricityAccountService } from './electricity-account.service.js';

describe('ElectricityAccountController', () => {
  let controller: ElectricityAccountController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ElectricityAccountController],
      providers: [ElectricityAccountService],
    }).compile();

    controller = module.get<ElectricityAccountController>(ElectricityAccountController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
