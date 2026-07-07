import { Injectable } from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class ConversationsService {
  constructor(private readonly prisma:PrismaService){}
  async create(createConversationDto: CreateConversationDto) {
    return await this.prisma.conversation.create({data:createConversationDto}) ;
  }

  async findAll() {
    return await this.prisma.conversation.findMany();
  }

  async findOne(id: number) {
    return await this.prisma.conversation.findUnique({where:{conversationId:id}});
  }

  update(id: number, updateConversationDto: UpdateConversationDto) {
    return `This action updates a #${id} conversation`;
  }

  remove(id: number) {
    return `This action removes a #${id} conversation`;
  }
}
