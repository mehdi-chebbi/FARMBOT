import { Injectable } from '@nestjs/common';
import { CreateSubstanceDto } from './dto/create-substance.dto';
import { UpdateSubstanceDto } from './dto/update-substance.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class SubstancesService {
  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreateSubstanceDto) {
    return await this.prisma.substance.create({ data: dto });
  }

  async findAll() {
    return await this.prisma.substance.findMany();
  }

  async findOne(id: number) {
    return `This action returns a #${id} substance`;
  }

  async update(id: number, dto: UpdateSubstanceDto) {
    return await this.prisma.substance.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    return await this.prisma.substance.delete({ where: { id } });
  }
}
