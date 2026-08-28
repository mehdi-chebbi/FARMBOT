import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RecommendationFeedbacksService } from './recommendation-feedbacks.service';
import { CreateRecommendationFeedbackDto } from './dto/create-recommendation-feedback.dto';
import { UpdateRecommendationFeedbackDto } from './dto/update-recommendation-feedback.dto';
import { ApiSecurity } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@Controller('recommendation-feedbacks')
export class RecommendationFeedbacksController {
  constructor(
    private readonly recommendationFeedbacksService: RecommendationFeedbacksService,
  ) {}

  // Create or update (uses upsert under the hood)
  @Post()
  create(@Body() dto: CreateRecommendationFeedbackDto) {
    return this.recommendationFeedbacksService.create(dto);
  }

  @Get()
  findAll() {
    return this.recommendationFeedbacksService.findAll();
  }

  // Get one feedback by ID
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.recommendationFeedbacksService.findOne(id);
  }

  // Update a feedback by ID
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRecommendationFeedbackDto,
  ) {
    return this.recommendationFeedbacksService.update(id, dto);
  }

  // Get current user feedback for a recommendation
  @Get('user/:recommendationId')
  getUserFeedback(
    @Param('recommendationId', ParseIntPipe) recommendationId: number,
    @Query('userId', ParseIntPipe) userId: number,
  ) {
    return this.recommendationFeedbacksService.findByUserAndRecommendation(
      userId,
      recommendationId,
    );
  }



@Post('default')
async createDefault(@Body() body: { userUserId: number; recommendationId: number }) {
  return this.recommendationFeedbacksService.createDefaultForUser(body.userUserId, body.recommendationId);
}




  // Delete a feedback by ID
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.recommendationFeedbacksService.remove(id);
  }

  // Count reactions for a recommendation
  @Get('count/:recommendationId')
  countReactions(
    @Param('recommendationId', ParseIntPipe) recommendationId: number,
  ) {
    return this.recommendationFeedbacksService.countReactions(recommendationId);
  }
}
