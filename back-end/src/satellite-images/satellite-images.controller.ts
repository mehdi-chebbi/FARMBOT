import { Controller, Get, Post, Body, Patch, Param, Delete, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { SatelliteImagesService } from './satellite-images.service';
import { CreateSatelliteImageDto } from './dto/create-satellite-image.dto';
import { UpdateSatelliteImageDto } from './dto/update-satellite-image.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ApiSecurity } from '@nestjs/swagger';

@UseGuards(JwtAuthGuard)
 @ApiSecurity('apiKey')
@Controller('satellite-images')
export class SatelliteImagesController {
  constructor(private readonly satelliteImagesService: SatelliteImagesService) {}


 @Post(':userId/:fieldId')
  async addSatelliteImages(
    @Param('userId') userId: string,
    @Param('fieldId') fieldId: string,
    @Body() body: { coordinates: number[][][]; date: string },
  ) {
   
    
    if (!body?.coordinates || !body?.date) {
      throw new HttpException(
        'Missing coordinates or date in request body',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.satelliteImagesService.addSatelliteImages(
      Number(userId),
      Number(fieldId),
      body.coordinates,
      
    );
  }
}
