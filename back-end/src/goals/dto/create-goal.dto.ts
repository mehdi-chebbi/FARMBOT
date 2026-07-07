import { ApiProperty } from '@nestjs/swagger';
import {IsInt, IsOptional, IsString } from 'class-validator';

export class CreateGoalDto {
    @ApiProperty()
    @IsString()
    goalName: string;

    @ApiProperty()
    @IsString()
    @IsOptional()
    goalDescription: string ;
    
}


