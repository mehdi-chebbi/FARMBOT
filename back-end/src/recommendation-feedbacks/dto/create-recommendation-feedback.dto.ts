import { IsEnum, IsInt } from 'class-validator';
import { REACTION } from '@prisma/client';

export class CreateRecommendationFeedbackDto {
  @IsEnum(REACTION)
  reaction: REACTION;

  @IsInt()
  userUserId: number;

  @IsInt()
  recommendationId: number;
}
