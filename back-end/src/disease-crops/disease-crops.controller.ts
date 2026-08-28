import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { DiseaseCropsService } from './disease-crops.service';
import { CreateDiseaseCropDto } from './dto/create-disease-crop.dto';
import { UpdateDiseaseCropDto } from './dto/update-disease-crop.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ApiSecurity } from '@nestjs/swagger';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@Controller('disease-crops')
export class DiseaseCropsController {
  constructor(private readonly diseaseCropsService: DiseaseCropsService) {}

  @Post()
  create(@Body() createDiseaseCropDto: CreateDiseaseCropDto) {
    return this.diseaseCropsService.create(createDiseaseCropDto);
  }

  @Get()
  findAll() {
    return this.diseaseCropsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.diseaseCropsService.findOne(+id);
  }
  @Get('/by-crop/:cropId')
  findByCrop(@Param('cropId') cropId: string) {
    return this.diseaseCropsService.findByCrop(+cropId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDiseaseCropDto: UpdateDiseaseCropDto) {
    return this.diseaseCropsService.update(+id, updateDiseaseCropDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.diseaseCropsService.remove(+id);
  }
}
