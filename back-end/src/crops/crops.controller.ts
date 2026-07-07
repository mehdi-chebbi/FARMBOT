import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { CropsService } from './crops.service';
import { CreateCropDto } from './dto/create-crop.dto';
import { UpdateCropDto } from './dto/update-crop.dto';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@ApiSecurity('apiKey')
@ApiTags('crops')
@Controller('crops')
export class CropsController {
  constructor(private readonly cropsService: CropsService) {}

  @Post('create')
  async create(@Body() createCropDto: CreateCropDto) {
    return await this.cropsService.create(createCropDto);
  }

  @Get('get-all')
  async findAll() {
    return await this.cropsService.findAll();
  }

  @Get('get-one/:id')
  async findOne(@Param('id') id: string) {
    return await this.cropsService.findOne(+id);
  }

  @Patch('update-one/:id')
  async update(@Param('id') id: string, @Body() updateCropDto: UpdateCropDto) {
    return await this.cropsService.update(+id, updateCropDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.cropsService.remove(+id);
  }
}
