import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { DiseasesService } from './diseases.service';
import { CreateDiseaseDto } from './dto/create-disease.dto';
import { UpdateDiseaseDto } from './dto/update-disease.dto';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@ApiTags('diseases')
@Controller('diseases')
export class DiseasesController {
  constructor(private readonly diseasesService: DiseasesService) {}

  @Post('create')
  async create(@Body() createDiseaseDto: CreateDiseaseDto) {
    return await this.diseasesService.create(createDiseaseDto);
  }

  @Get('get-all')
  async findAll() {
    return await this.diseasesService.findAll();
  }

  @Get('get-one/:id')
  async findOne(@Param('id') id: string) {
    return await this.diseasesService.findOne(+id);
  }

  @Patch('update/:id')
  async update(@Param('id') id: string, @Body() updateDiseaseDto: UpdateDiseaseDto) {
    return await this.diseasesService.update(+id, updateDiseaseDto);
  }

  @Delete('delete/:id')
  async remove(@Param('id') id: string) {
    return await this.diseasesService.remove(+id);
  }
}
