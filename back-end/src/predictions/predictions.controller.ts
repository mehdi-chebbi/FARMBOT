import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { PredictionsService } from './predictions.service';
import { CreateAiPredictionDto, CreatePredictionDto } from './dto/create-prediction.dto';
import { UpdatePredictionDto } from './dto/update-prediction.dto';
import { ApiSecurity } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@Controller('predictions')
export class PredictionsController {
  constructor(private readonly predictionsService: PredictionsService) {}

  @Post()
  create(@Body() createPredictionDto: CreatePredictionDto) {
    return this.predictionsService.create(createPredictionDto);
  }
  @Post('ai')
  createAiPredection(@Body() dto: CreateAiPredictionDto) {
    return this.predictionsService.createAiPrediction(dto);
  }
  @Get('feedback-stats')
  async getFeedbackStats() {
    return this.predictionsService.getUsersReactionStats();
  }


  @Get('latest')
  async getLatestPredictions() {
    return this.predictionsService.getLatestPredictions();
  }

  @Get()
  findAll() {
    return this.predictionsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.predictionsService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePredictionDto: UpdatePredictionDto,
  ) {
    return this.predictionsService.update(+id, updatePredictionDto);
  }
  @Patch(':id/reaction')
  async updateReaction(
    @Param('id', ParseIntPipe) id: number,
    @Body('reaction') reaction: 'LIKE' | 'DISLIKE' | 'NOTHING',
  ) {
    return this.predictionsService.updateReaction(id, reaction);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.predictionsService.remove(+id);
  }
}
