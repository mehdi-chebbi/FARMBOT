import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class CreateCropDto {

    @ApiProperty()
    @IsString()
    cropName
    @ApiProperty()
    @IsString()
    cropNameFr
    @ApiProperty()
    @IsString()
    cropNameAr
}
