import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateFarmDto {

    @ApiProperty()
    @IsString()
    farmName

    @ApiProperty()
    @IsString()
    @IsOptional()
    farmDescription 

    @ApiProperty()
    @IsString()
    farmArea 

    @ApiProperty()
    @IsNumber()
    irrigationId

    @ApiProperty()
    @IsBoolean()
    @IsOptional()
    smartIrrigation 

    @ApiProperty()
    @IsString()
    latitude 

    @ApiProperty()
    @IsString()
    longitude

    @ApiProperty()
    @IsString()
    coordinates

    @ApiProperty()
    @IsString()
    mapLink 
    
    @ApiProperty()
    @IsInt()
    farmerId

    @ApiProperty()
    parcels

}
