import { ApiProperty } from '@nestjs/swagger';
import {IsInt, IsOptional, IsString } from 'class-validator';

export class CreateDiseaseDto {
    @ApiProperty()
    @IsString()
    diseaseName: string;
    @ApiProperty()
    @IsString()
    @IsOptional()
    diseaseNameAr: string ;
    @ApiProperty()
    @IsString()
    @IsOptional()
    diseaseNameFr: string ;
    @ApiProperty()
    @IsString()
    @IsOptional()
    diseaseDescription: string ;
    @ApiProperty()
    @IsString()
    @IsOptional()
    diseaseDescriptionAr: string ;
    @ApiProperty()
    @IsString()
    @IsOptional()
    diseaseDescriptionEn: string ;
    
}


