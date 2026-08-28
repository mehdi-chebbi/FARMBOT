import { Injectable } from '@nestjs/common';
import { CreateIrrigationDto } from './dto/create-irrigation.dto';
import { UpdateIrrigationDto } from './dto/update-irrigation.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class IrrigationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createIrrigationDto: CreateIrrigationDto) {
    return await this.prisma.irrigation.create({data:createIrrigationDto})
  }

  async findAll() {
    return await this.prisma.irrigation.findMany()
  }

  async findOne(id: number) {
    return await this.prisma.irrigation.findUnique({where:{irrigationId:id}})
  }
//  async findOne(id: number) {
//     const irrigation = await this.prisma.irrigation.findUnique({
//       where: { irrigationId: id },
//     });

//     if (!irrigation) {
//       throw new NotFoundException(`Irrigation with ID ${id} not found`);
//     }

//     return irrigation;
//   }

  async update(id: number, updateIrrigationDto: UpdateIrrigationDto) {
    return await this.prisma.irrigation.update({
      where: { irrigationId: id },
      data: updateIrrigationDto,
    });
  }


    async remove(id: number) {
    return await this.prisma.irrigation.delete({
      where: { irrigationId: id },
    });
  }
}
