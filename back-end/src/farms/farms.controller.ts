import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FarmsService } from './farms.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@ApiSecurity('apiKey')
@ApiTags('farms')
@Controller('farms')
export class FarmsController {
  constructor(private readonly farmsService: FarmsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('create')
  create(@Body() createFarmDto: CreateFarmDto, @Request() req) {
    return this.farmsService.create(createFarmDto, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('create-many')
  createMany(@Body() createFarmDtos: CreateFarmDto[], @Request() req) {
    return this.farmsService.createMany(createFarmDtos, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createFarm(@Body() createFarmDto: CreateFarmDto, @Request() req) {
    const farm = await this.farmsService.createFarmWithParcelsAndCrops(
      createFarmDto,
      req.user.userId,
    );
    return farm;
  }

  @Get('get-all')
  findAll() {
    return this.farmsService.findAll();
  }

  @Get('get-farms-user/:userId')
  findAllOfUser(@Param('userId') userId: string) {
    return this.farmsService.findFarmsOfOneUser(+userId);
  }

  @Get('get-one/:id')
  findOne(@Param('id') id: string) {
    return this.farmsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFarmDto: UpdateFarmDto) {
    return this.farmsService.update(+id, updateFarmDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.farmsService.remove(+id);
  }
}
