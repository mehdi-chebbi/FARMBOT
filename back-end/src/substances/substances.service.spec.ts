import { Test, TestingModule } from '@nestjs/testing';
import { SubstancesService } from './substances.service';

describe('SubstancesService', () => {
  let service: SubstancesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SubstancesService],
    }).compile();

    service = module.get<SubstancesService>(SubstancesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
