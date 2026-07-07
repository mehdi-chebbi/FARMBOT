import { Module } from '@nestjs/common';
import { RecommendationFeedbacksService } from './recommendation-feedbacks.service';
import { RecommendationFeedbacksController } from './recommendation-feedbacks.controller';

@Module({
  controllers: [RecommendationFeedbacksController],
  providers: [RecommendationFeedbacksService],
})
export class RecommendationFeedbacksModule {}
