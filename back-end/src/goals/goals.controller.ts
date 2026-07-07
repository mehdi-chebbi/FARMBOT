import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@ApiTags('goals')
@Controller('goals')
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Post('create')
  async create(@Body() createDiseaseDto: CreateGoalDto) {
    return await this.goalsService.create(createDiseaseDto);
  }

  @Get('get-all')
  async findAll() {
    return await this.goalsService.findAll();
  }

  @Get('get-one/:id')
  async findOne(@Param('id') id: string) {
    return await this.goalsService.findOne(+id);
  }

  @Patch('update/:id')
  async update(@Param('id') id: string, @Body() updateDiseaseDto: UpdateGoalDto) {
    return await this.goalsService.update(+id, updateDiseaseDto);
  }

  @Delete('delete/:id')
  async remove(@Param('id') id: string) {
    return await this.goalsService.remove(+id);
  }
}
