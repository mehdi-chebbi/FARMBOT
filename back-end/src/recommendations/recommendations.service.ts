import { Injectable } from '@nestjs/common';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { UpdateRecommendationDto } from './dto/update-recommendation.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class RecommendationsService {
  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreateRecommendationDto & { fileUrl?: string }) {
    console.log(dto);
    
    return await this.prisma.recommendation.create({
      data: {
        diseaseCropId: Number(dto.diseaseCropId),
        substanceId: Number(dto.substanceId),
        frequence: Number(dto.frequence),
        dose: Number(dto.dose),
        recommendationText: dto.recommendationText,
        tasks: dto.tasks,
        fileUrl: dto.fileUrl ?? null,
        doseUnit: dto.doseUnit ?? null,
      },
    });
  }

  async findAll() {
    return await this.prisma.recommendation.findMany({
      include: {
        Substance: true,
        diseaseCrop: { include: { crop: true, Disease: true } },
        recommendationFeedbacks: { include: { User: true } },
      },
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} recommendation`;
  }
  findByDiseaseCropId(diseaseCropId: number) {
    return this.prisma.recommendation.findMany({
      where: { diseaseCropId },
      include: { Substance: true },
    });
  }

async update(id: number, dto: UpdateRecommendationDto & { fileUrl?: string }) {
  console.log(dto);
  return await this.prisma.recommendation.update({
    where: { id },
    data: {
      diseaseCropId: dto.diseaseCropId ? Number(dto.diseaseCropId) : undefined,
      substanceId: dto.substanceId ? Number(dto.substanceId) : undefined,
      frequence: dto.frequence ? Number(dto.frequence) : undefined,
      dose: dto.dose ? Number(dto.dose) : undefined,
      recommendationText: dto.recommendationText,
      tasks: dto.tasks,
      fileUrl: dto.fileUrl ?? undefined,
      doseUnit: dto.doseUnit ?? undefined,
    },
  });
}

  remove(id: number) {
    return this.prisma.recommendation.delete({ where: { id } });
  }
}
