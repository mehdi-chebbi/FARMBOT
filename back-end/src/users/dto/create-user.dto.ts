import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
    @ApiProperty({ example: 'flen ben flen' })
    @IsString()
    fullName: string;

    @ApiProperty({ example: 'user@oss.com' })
    @IsEmail()
    email: string;

    @ApiProperty()
    @IsString()
    password: string;

    @ApiProperty({ enum: Role})
    @IsEnum(Role)
    role?: Role;
    
    @ApiProperty()
    @IsOptional()
    @IsString()
    profileImageUrl:string
    @ApiProperty()
    @IsOptional()
    @IsString()
    phoneNumber:string
    @ApiProperty()
    @IsOptional()
    @IsString()
    organization:string

}
