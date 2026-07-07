import { Module } from '@nestjs/common';
import { DiseaseCropsService } from './disease-crops.service';
import { DiseaseCropsController } from './disease-crops.controller';

@Module({
  controllers: [DiseaseCropsController],
  providers: [DiseaseCropsService],
})
export class DiseaseCropsModule {}
