import { Injectable } from '@nestjs/common';
import { CreateDiseaseCropDto } from './dto/create-disease-crop.dto';
import { UpdateDiseaseCropDto } from './dto/update-disease-crop.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class DiseaseCropsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDiseaseCropDto) {
    return await this.prisma.diseaseCrop.create({
      data: {
        cropId: dto.cropId,
        diseaseId: dto.diseaseId,
        humidityMax: dto.humidityMax,
        humidityMin: dto.humidityMin,
        temperatureMax: dto.temperatureMax,
        temperatureMin: dto.temperatureMin,
        irrigation: dto.irrigation,
        stage: dto.stage,
      },
    });
  }

  async findAll() {
    return await this.prisma.diseaseCrop.findMany({
      include: {
        Disease: true,
        crop: true,
      },
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} diseaseCrop`;
  }

  findByCrop(id: number) {
    return this.prisma.diseaseCrop.findMany({where:{cropId:id},include:{Disease:true}});
  }

  async update(id: number, dto: UpdateDiseaseCropDto) {
    
    return await this.prisma.diseaseCrop.update({
      where: { id },
      data: dto
    });
  }

  async remove(id: number) {
    return await this.prisma.diseaseCrop.delete({ where: { id } });
  }
}
