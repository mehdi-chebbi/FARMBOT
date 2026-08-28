import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { UpdateRecommendationDto } from './dto/update-recommendation.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiSecurity } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@Controller('recommendations')
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/recommendations', // folder to save files
        filename: (req, file, cb) => {
          const randomName = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        // Allow any file type, or customize
        if (!file) return cb(null, true);
        cb(null, true);
      },
    }),
  )
  async create(
    @Body() dto: CreateRecommendationDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      dto['fileUrl'] = `/uploads/recommendations/${file.filename}`;
    }
    return this.recommendationsService.create(dto);
  }

  @Get()
  findAll() {
    return this.recommendationsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.recommendationsService.findOne(+id);
  }
  @Get('/by-disease-crop/:diseaseCropId')
  findByDiseaseCropId(@Param('diseaseCropId') diseaseCropId: string) {
    return this.recommendationsService.findByDiseaseCropId(+diseaseCropId);
  }

   @Patch(':id')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/recommendations',
        filename: (req, file, cb) => {
          const randomName = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => cb(null, true),
    }),
  )
  async update(
    @Param('id') id: string,
    @Body() updateRecommendationDto: UpdateRecommendationDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      updateRecommendationDto['fileUrl'] = `/uploads/recommendations/${file.filename}`;
    }
    return this.recommendationsService.update(+id, updateRecommendationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.recommendationsService.remove(+id);
  }
}
