import { PartialType } from '@nestjs/swagger';
import { CreateSatelliteImageDto } from './create-satellite-image.dto';

export class UpdateSatelliteImageDto extends PartialType(CreateSatelliteImageDto) {}
