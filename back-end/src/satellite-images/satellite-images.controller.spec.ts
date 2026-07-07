import { Test, TestingModule } from '@nestjs/testing';
import { SatelliteImagesController } from './satellite-images.controller';
import { SatelliteImagesService } from './satellite-images.service';

describe('SatelliteImagesController', () => {
  let controller: SatelliteImagesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SatelliteImagesController],
      providers: [SatelliteImagesService],
    }).compile();

    controller = module.get<SatelliteImagesController>(SatelliteImagesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
