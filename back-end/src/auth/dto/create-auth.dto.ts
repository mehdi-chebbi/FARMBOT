import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty,MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty()
  // @IsEmail()
  email: string;
  @ApiProperty()
  @IsNotEmpty()
  password: string;
  @ApiProperty()
  phoneNumber:string

}
export class LoginAdminDto {
  @ApiProperty()
  @IsEmail()
  email: string;
  @ApiProperty()
  @IsNotEmpty()
  password: string;
}

export class RegisterDto {
  @ApiProperty()
  @IsEmail()
  email: string;
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}

export class ResetPassword {
  token?: string;       // for email reset
  phoneNumber?: string; // for phone reset
  code?: string;        // code sent via SMS
  newPass: string;
  confirmPass: string;
}