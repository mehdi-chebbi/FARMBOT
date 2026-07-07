import {
  Controller,
  Post,
  Body,
  Get,
  Request,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginAdminDto, LoginDto, RegisterDto, ResetPassword } from './dto/create-auth.dto';
import { ApiSecurity } from '@nestjs/swagger';
import { JwtAuthGuard } from './jwt-auth.guard';
import { post } from 'axios';

type RegisterByPhoneNumberDto = {
  phoneNumber: string;
  password: string;
};
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('refresh')
  async refreshToken(@Body() body: { refreshToken: string }) {
    const { refreshToken } = body;
    try {
      const newTokens = await this.authService.refreshToken(refreshToken);
      return  newTokens
      
    } catch (error) {
      throw new HttpException(
        error.message || 'Error refreshing token',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  
@Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('register-by-phone-number')
  registerByPhoneNumber(@Body() dto: RegisterByPhoneNumberDto) {
    return this.authService.registerByPhoneNumber(dto);
  }

  @Post('confirm')
  confirm(@Body() dto: { email: string; code: string }) {
    return this.authService.confirmCode(dto);
  }
  @Post('confirm-sms')
  confirmSms(@Body() dto: { phoneNumber: string; code: string }) {
    return this.authService.confirmCodeSms(dto);
  }
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
  @Post('login-admin')
  loginAdmin(@Body() dto: LoginAdminDto) {
    return this.authService.loginAdmin(dto);
  }
  @ApiSecurity('apiKey') // for swagger
  @UseGuards(JwtAuthGuard) // the get don't work without token
  @Get('me')
  me(@Request() req) {
    return this.authService.me(req.get('Authorization').replace('Bearer ', ''));
  }

 @Post('forgot-password')
async forgot(@Body() body: { email?: string; phone?: string }) {
  const { email, phone } = body;
  try {
    const result = await this.authService.forgotPassword(email, phone);
    return {
      success: true,
      message: 'Lien de réinitialisation envoyé',
      data: result,
    };
  } catch (error) {
    throw new HttpException(
      error.message || 'Erreur lors de la demande',
      error.status || HttpStatus.BAD_REQUEST,
    );
  }
}

@Post('reset-password')
async reset(@Body() dto: ResetPassword) {
  try {
    const result = await this.authService.resetPassword(
      dto.newPass,
      dto.confirmPass,
      dto.token,
      dto.phoneNumber,
      dto.code
    );
    return { success: true, message: 'Mot de passe réinitialisé', data: result };
  } catch (error) {
    throw new HttpException(
      error.message || 'Erreur de réinitialisation',
      error.status || HttpStatus.BAD_REQUEST,
    );
  }
}

}
