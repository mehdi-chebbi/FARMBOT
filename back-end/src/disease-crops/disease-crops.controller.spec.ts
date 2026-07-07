import { Test, TestingModule } from '@nestjs/testing';
import { DiseaseCropsController } from './disease-crops.controller';
import { DiseaseCropsService } from './disease-crops.service';

describe('DiseaseCropsController', () => {
  let controller: DiseaseCropsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DiseaseCropsController],
      providers: [DiseaseCropsService],
    }).compile();

    controller = module.get<DiseaseCropsController>(DiseaseCropsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
