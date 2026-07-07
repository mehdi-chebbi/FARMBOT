import { Injectable } from '@nestjs/common';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class GoalsService {
  constructor(private readonly prisma:PrismaService){}
    async create(createGoalDto: CreateGoalDto) {
      return await this.prisma.farmGoals.create({data:createGoalDto})
    }
  
    async findAll() {
      return await this.prisma.farmGoals.findMany();
    }
  
    async findOne(id: number) {
      return await this.prisma.farmGoals.findUnique({where:{goalId:id}});
    }
  
    update(id: number, updateGoalDto: UpdateGoalDto) {
      return `This action updates a #${id} disease`;
    }
  
    remove(id: number) {
      return `This action removes a #${id} disease`;
    }
}
