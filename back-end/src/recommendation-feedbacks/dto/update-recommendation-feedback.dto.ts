import { IsEnum } from 'class-validator';
import { REACTION } from '@prisma/client';

export class UpdateRecommendationFeedbackDto {
  @IsEnum(REACTION)
  reaction: REACTION;
}
