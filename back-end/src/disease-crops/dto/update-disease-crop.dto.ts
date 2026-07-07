import { PartialType } from '@nestjs/swagger';
import { CreateDiseaseCropDto } from './create-disease-crop.dto';

export class UpdateDiseaseCropDto extends PartialType(CreateDiseaseCropDto) {}
