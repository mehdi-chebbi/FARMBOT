import { ApiProperty } from '@nestjs/swagger';
import { Stage } from '@prisma/client';
import { IsNotEmpty } from 'class-validator';

export class CreatePredictionDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  parcelId: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  conversationId: number;

  @ApiProperty({ example: 'SEEDLING', enum: Stage })
  @IsNotEmpty()
  stage: Stage;

  @IsNotEmpty()
  @ApiProperty({ example: 25.5 })
  temperature: number;

  @ApiProperty({ example: 60.0 })
  @IsNotEmpty()
  humidity: number;

  @ApiProperty({ example: true })
  @IsNotEmpty()
  irrigation: boolean;
}
export class CreateAiPredictionDto {
  @ApiProperty()
  @IsNotEmpty()
  crop_type: string;
  @ApiProperty()
  growth_stage: string;
  @ApiProperty()
  air_temperature: string;
  @ApiProperty()
  humidity: string;
  @ApiProperty({ format: 'YYYY-MM-DD' })
  planting_date: string;
  @ApiProperty({ format: 'YYYY-MM-DD' })
  harvesting_date: string;
  @ApiProperty()
  area_hectares: string;
  @ApiProperty()
  irrigation_type: string;
  system_language: string;
}
