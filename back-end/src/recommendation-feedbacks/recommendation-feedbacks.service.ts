import { Injectable } from '@nestjs/common';
import { CreateRecommendationFeedbackDto } from './dto/create-recommendation-feedback.dto';
import { UpdateRecommendationFeedbackDto } from './dto/update-recommendation-feedback.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class RecommendationFeedbacksService {
  constructor(private readonly prisma: PrismaService) {}

  // Create or update feedback
  async create(createDto: CreateRecommendationFeedbackDto) {
    return this.prisma.recommendationFeedback.upsert({
      where: {
        userUserId_recommendationId: {
          userUserId: createDto.userUserId,
          recommendationId: createDto.recommendationId,
        },
      },
      update: { reaction: createDto.reaction },
      create: {
        reaction: createDto.reaction,
        userUserId: createDto.userUserId,
        recommendationId: createDto.recommendationId,
      },
    });
  }
  async findAll() {
    return this.prisma.recommendationFeedback.findMany({
      include: { User: true, Recommendation: true },
    });
  }

  // Get one feedback by its ID
  async findOne(id: number) {
    return this.prisma.recommendationFeedback.findUnique({
      where: { id },
      include: { User: true, Recommendation: true },
    });
  }

  // Update reaction by feedback ID
  async update(id: number, updateDto: UpdateRecommendationFeedbackDto) {
    return this.prisma.recommendationFeedback.update({
      where: { id },
      data: { reaction: updateDto.reaction },
    });
  }

  // Delete feedback by ID
  async remove(id: number) {
    return this.prisma.recommendationFeedback.delete({
      where: { id },
    });
  }
  // In recommendation-feedbacks.service.ts
  async findByUserAndRecommendation(
    userUserId: number,
    recommendationId: number,
  ) {
    return this.prisma.recommendationFeedback.findUnique({
      where: {
        userUserId_recommendationId: { userUserId, recommendationId },
      },
    });
  }


async createDefaultForUser(userUserId: number, recommendationId: number) {
  // Create only if not exists
  return this.prisma.recommendationFeedback.upsert({
    where: {
      userUserId_recommendationId: { userUserId, recommendationId },
    },
    update: {}, // do nothing if exists
    create: {
      userUserId,
      recommendationId,
      reaction: 'NOTHING',
    },
  });
}





  // Count reactions (likes/dislikes) for a recommendation
  async countReactions(recommendationId: number) {
    return this.prisma.recommendationFeedback.groupBy({
      by: ['reaction'],
      where: { recommendationId },
      _count: { reaction: true },
    });
  }
}
