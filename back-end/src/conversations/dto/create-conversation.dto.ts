import { ApiProperty } from '@nestjs/swagger';
import {IsInt, IsOptional, IsString } from 'class-validator';

export class CreateConversationDto {
    @ApiProperty()
    @IsString()
    @IsOptional()
    title: string;

    @ApiProperty()
    @IsString()
    @IsOptional()
    farmId: number;

    @ApiProperty()
    @IsInt()
    userId: number;
    
}
