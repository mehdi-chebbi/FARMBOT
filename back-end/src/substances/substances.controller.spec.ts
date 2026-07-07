import { Test, TestingModule } from '@nestjs/testing';
import { SubstancesController } from './substances.controller';
import { SubstancesService } from './substances.service';

describe('SubstancesController', () => {
  let controller: SubstancesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubstancesController],
      providers: [SubstancesService],
    }).compile();

    controller = module.get<SubstancesController>(SubstancesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
