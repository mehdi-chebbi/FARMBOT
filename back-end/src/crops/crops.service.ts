import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateCropDto } from './dto/create-crop.dto';
import { UpdateCropDto } from './dto/update-crop.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class CropsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createCropDto: CreateCropDto) {
    return await this.prisma.cropType.create({ data: createCropDto });
  }

  async findAll() {
    return await this.prisma.cropType.findMany();
  }

  async findOne(id: number) {
    return await this.prisma.cropType.findUnique({ where: { cropId: id } });
  }

  async update(id: number, updateCropDto: UpdateCropDto) {
    return await this.prisma.cropType.update({
      where: { cropId: id },
      data: updateCropDto,
    });
  }

  async remove(id: number) {
    try {
      return await this.prisma.cropType.delete({ where: { cropId: id } });
    } catch (error) {
      throw new HttpException(
        'Crop type not found or could not be deleted.',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
