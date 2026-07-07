import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { SubstancesService } from './substances.service';
import { CreateSubstanceDto } from './dto/create-substance.dto';
import { UpdateSubstanceDto } from './dto/update-substance.dto';
import { ApiSecurity } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@Controller('substances')
export class SubstancesController {
  constructor(private readonly substancesService: SubstancesService) {}

  @Post()
  create(@Body() createSubstanceDto: CreateSubstanceDto) {
    return this.substancesService.create(createSubstanceDto);
  }

  @Get()
  findAll() {
    return this.substancesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.substancesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSubstanceDto: UpdateSubstanceDto) {
    return this.substancesService.update(+id, updateSubstanceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.substancesService.remove(+id);
  }
}
