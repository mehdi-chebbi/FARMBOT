import { Test, TestingModule } from '@nestjs/testing';
import { DiseaseCropsService } from './disease-crops.service';

describe('DiseaseCropsService', () => {
  let service: DiseaseCropsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DiseaseCropsService],
    }).compile();

    service = module.get<DiseaseCropsService>(DiseaseCropsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
