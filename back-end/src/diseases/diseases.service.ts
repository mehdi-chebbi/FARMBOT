import { Injectable } from '@nestjs/common';
import { CreateDiseaseDto } from './dto/create-disease.dto';
import { UpdateDiseaseDto } from './dto/update-disease.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class DiseasesService {
  constructor(private readonly prisma: PrismaService) {}
  async create(createDiseaseDto: CreateDiseaseDto) {
    return await this.prisma.disease.create({ data: createDiseaseDto });
  }

  async findAll() {
    return await this.prisma.disease.findMany();
  }

  async findOne(id: number) {
    return await this.prisma.disease.findUnique({ where: { diseaseId: id } });
  }

  update(id: number, updateDiseaseDto: UpdateDiseaseDto) {
    return this.prisma.disease.update({
      where: { diseaseId: id },
      data: updateDiseaseDto,
    });
  }

  remove(id: number) {
    return this.prisma.disease.delete({ where: { diseaseId: id } });
  }
}
