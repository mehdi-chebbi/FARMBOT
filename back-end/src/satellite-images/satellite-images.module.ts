import { Module } from '@nestjs/common';
import { SatelliteImagesService } from './satellite-images.service';
import { SatelliteImagesController } from './satellite-images.controller';

@Module({
  controllers: [SatelliteImagesController],
  providers: [SatelliteImagesService],
})
export class SatelliteImagesModule {}
