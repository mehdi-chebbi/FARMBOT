import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { IrrigationService } from './irrigation.service';
import { CreateIrrigationDto } from './dto/create-irrigation.dto';
import { UpdateIrrigationDto } from './dto/update-irrigation.dto';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@ApiTags('irrigation')
@Controller('irrigation')
export class IrrigationController {
  constructor(private readonly irrigationService: IrrigationService) {}

  @Post('create')
  async create(@Body() createIrrigationDto: CreateIrrigationDto) {
    return await this.irrigationService.create(createIrrigationDto);
  }

  @Get('get-all')
  async findAll() {
    return await this.irrigationService.findAll();
  }

  @Get('get-one/:id')
  async findOne(@Param('id') id: string) {
    return await this.irrigationService.findOne(+id);
  }

  @Patch('update/:id')
  async update(@Param('id') id: string, @Body() updateIrrigationDto: UpdateIrrigationDto) {
    return await this.irrigationService.update(+id, updateIrrigationDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.irrigationService.remove(+id);
  }
}
