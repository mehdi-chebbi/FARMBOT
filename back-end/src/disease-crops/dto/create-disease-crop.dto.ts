import { Stage } from '@prisma/client';

export class CreateDiseaseCropDto {
  cropId: number;
  diseaseId: number;
  stage: Stage;
  temperatureMin: number;
  temperatureMax: number;
  humidityMin: number;
  humidityMax: number;
  irrigation: boolean;
}
