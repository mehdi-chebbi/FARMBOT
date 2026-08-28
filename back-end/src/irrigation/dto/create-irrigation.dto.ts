import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateIrrigationDto {
  @ApiProperty()
  @IsString()
  irrigationName: string;

  @ApiProperty()
  @IsString()
  irrigationNameAr ?: string;

  @ApiProperty()
  @IsString()
  irrigationNameFr ?: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsString()
  descriptionAr ?: string;

  @ApiProperty()
  @IsString()
  descriptionFr ?: string;
}
