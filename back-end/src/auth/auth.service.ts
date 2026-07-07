import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

import { PrismaService } from 'nestjs-prisma'; // adjust path if needed
import { MailService } from 'src/mail/mail.service';
import { nanoid } from 'nanoid';
import axios from 'axios';
import { User } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

 async refreshToken(refreshToken: string) {
  try {
    const decoded = await this.jwtService.verifyAsync(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET,
    });
    const user = await this.prisma.user.findUnique({
      where: { userId: decoded.userId },
    } );
    
    if (!user) {
      throw new UnauthorizedException();
    }
    
    // قارن الـ refresh token مع الـ hash المخزن في DB
    console.log('User found:', user);
    const isRefreshTokenValid = await bcrypt.compare(
      refreshToken,
      user.refreshToken
    );
    if (!user.refreshToken) {
  throw new UnauthorizedException();
}
    console.log('isRefreshTokenValid:', isRefreshTokenValid);
    // console.log('Decoded refresh token:', decoded);
    if (!isRefreshTokenValid) {
      throw new UnauthorizedException();
    }

    const { password, ...payload } = user;

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.SECRET_KEY,
      expiresIn: "15m",
    });

    const newRefreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: "15d",
    });

    const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);

    await this.prisma.user.update({
      where: { userId: user.userId },
      data: { refreshToken: hashedNewRefreshToken },
    });
    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  } catch {
    throw new UnauthorizedException("Invalid refresh token");
  }
}
  // REGISTER
  async register(dto: { email: string; password: string }) {
    const userExists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const short = nanoid(6);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        fullName: '',
        confirmationCode: short,
      },
    });

    await this.mailService.sendEmailVerificationCode(dto.email, short);
    // const result=await this.login({ email: dto.email, password: dto.password });
    return {
      message: 'User registered successfully',
      status: 'SUCCESS',
    };
  }
  async registerByPhoneNumber(dto: { phoneNumber: string; password: string }) {
    const userExists = await this.prisma.user.findUnique({
      where: { phoneNumber: dto.phoneNumber },
    });
    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const short = nanoid(6);
    const user = await this.prisma.user.create({
      data: {
        phoneNumber: dto.phoneNumber,
        password: hashedPassword,
        fullName: '',
        confirmationCode: short,
      },
    });
    const apiKey = process.env.WINSMS_API_KEY;
    console.log(apiKey, '<<<<<<<<<<');
    const from = 'SmartFarmTN';
    const smsText = encodeURIComponent(`Code de vérification: ${short}`);
    const response = await axios.get(
      `https://www.winsmspro.com/sms/sms/api?action=send-sms&api_key=${apiKey}&to=216${dto.phoneNumber}&from=${from}&sms=Code de vérification: ${smsText}`,
    );
    console.log('SMS sent response:');

    console.log(response.data);

    // const result=await this.login({ email: dto.email, password: dto.password });
    return {
      message: 'User registered successfully',
      status: 'SUCCESS',
    };
  }
  async confirmCode(dto: { email: string; code: string }) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      throw new BadRequestException('Invalid or email');
    }
    if (user.confirmationCode !== dto.code) {
      throw new BadRequestException('Invalid code');
    }

    await this.prisma.user.update({
      where: { email: dto.email },
      data: { isConfirmed: true, confirmationCode: null },
    });

    const { password, ...result } = user;

    const token = await this.jwtService.signAsync(result);

    return {
      access_token: token,
    };
  }
  async confirmCodeSms(dto: { phoneNumber: string; code: string }) {
    const user = await this.prisma.user.findUnique({
      where: { phoneNumber: dto.phoneNumber },
    });
    if (!user) {
      throw new BadRequestException('Invalid or phone');
    }
    if (user.confirmationCode !== dto.code) {
      throw new BadRequestException('Invalid code');
    }
    await this.prisma.user.update({
      where: { phoneNumber: dto.phoneNumber },
      data: { isConfirmed: true, confirmationCode: null },
    });
    const { password, ...result } = user;
    const token = await this.jwtService.signAsync(result);

    return {
      access_token: token,
    };
  }

  // LOGIN
  async login(dto: { email: string; phoneNumber: string; password: string }) {
    if (!dto.email && !dto.phoneNumber) {
      throw new BadRequestException('Email or phone number is required');
    }
    if (dto.email && dto.phoneNumber) {
      throw new BadRequestException('Email or phone number only');
    }
    let user: any;
    if (dto.phoneNumber) {
      user = await this.prisma.user.findUnique({
        where: { phoneNumber: dto.phoneNumber },
        include: {
          farms: {
            include: {
              parcels: {
                include: { cropParcels: { include: { crop: true } } },
              },
            },
          },
        },
      });
    }
    if (dto.email) {
      user = await this.prisma.user.findUnique({
        where: { email: dto.email },
        include: {
          farms: {
            include: {
              parcels: {
                include: { cropParcels: { include: { crop: true } } },
              },
            },
          },
        },
      });
    }
    if (!user || !user.isConfirmed || user.role === 'Admin') {
      throw new UnauthorizedException('Invalid email');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }
    const { password, ...result } = user;

    const access_token = await this.jwtService.signAsync(result);
    const refresh_token = await this.jwtService.signAsync(result, {
      expiresIn: '15 days',
      secret: process.env.JWT_REFRESH_SECRET,
    });
    const hashedRefresh = await bcrypt.hash(refresh_token, 10);

    await this.prisma.user.update({
      where: {
        userId: user.userId,
      },
      data: {
        refreshToken: hashedRefresh,
      },
    });
    return {
      access_token: access_token,
      refresh_token: refresh_token,
    };
  }
  async loginAdmin(dto: { email: string; password: string }) {
    if (!dto.email) {
      throw new BadRequestException('Email  is required');
    }

    let user: any;

    user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: {
        farms: {
          include: {
            parcels: {
              include: { cropParcels: { include: { crop: true } } },
            },
          },
        },
      },
    });

    if (!user || !user.isConfirmed || user.role !== 'Admin') {
      throw new UnauthorizedException('Invalid email');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }
    const { password, ...result } = user;

   const access_token = await this.jwtService.signAsync(result);
    const refresh_token = await this.jwtService.signAsync(result, {
      expiresIn: '15 days',
      secret: process.env.JWT_REFRESH_SECRET,
    });
    const hashedRefresh = await bcrypt.hash(refresh_token, 10);

    await this.prisma.user.update({
      where: {
        userId: user.userId,
      },
      data: {
        refreshToken: hashedRefresh,
      },
    });
    return {
      access_token: access_token,
      refresh_token: refresh_token,
    };
  }
  async me(token: string) {
    const myInfo = this.jwtService.decode(token);
    const user = this.prisma.user.findUnique({
      where: { userId: (myInfo as any).userId },
      include: {
        farms: {
          include: {
            parcels: { include: { cropParcels: { include: { crop: true } } } },
          },
        },
      },
    });
    return user;
  }

  async forgotPassword(email?: string, phone?: string) {
    try {
      if (!email && !phone) {
        throw new HttpException(
          'Email or phone is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      const user = await this.prisma.user.findFirst({
        where: {
          OR: [
            email ? { email } : undefined,
            phone
              ? { phoneNumber: phone.replace(/\s+/g, '').trim() }
              : undefined,
          ].filter(Boolean) as any[],
        },
      });

      if (!user) {
        console.log('User not found with provided email/phone');
        throw new HttpException('User not found', HttpStatus.BAD_REQUEST);
      }

      let token: string;

      if (email) {
        // Long token for email reset
        token = crypto.randomBytes(32).toString('hex');
        console.log('Generated email token:', token);
      } else if (phone) {
        // Short 6-digit code for SMS
        token = Math.floor(100000 + Math.random() * 900000)
          .toString()
          .trim();
        console.log('Generated SMS code:', token);
      } else {
        throw new HttpException(
          'User has no email or phone',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Save token/code in DB
      await this.prisma.user.update({
        where: { userId: user.userId },
        data: {
          resetToken: token,
          resetTokenExpiry: new Date(Date.now() + 1000 * 60 * 60), // 1 hour
        },
      });

      if (email) {
        console.log('Sending password reset email to:', user.email);
        await this.mailService.sendPasswordResetEmail(email, token);
      } else if (phone) {
        console.log('Sending SMS with code to:', phone,user.phoneNumber?.replace("+",""));
        const apiKey = process.env.WINSMS_API_KEY;
        const from = 'SmartFarmTN';
        const smsText = encodeURIComponent(
          `Code de réinitialisation: ${token}`,
        );
        const res = await axios.get(
          `https://www.winsmspro.com/sms/sms/api?action=send-sms&api_key=${apiKey}&to=${user.phoneNumber?.replace("+","")}&from=${from}&sms=${smsText}`,
        );
        console.log('SMS sent response:', res.data);
      }

      return { message: 'Reset link/code sent' };
    } catch (error) {
      console.error('forgotPassword error:', error);
      throw error;
    }
  }

  async resetPassword(
    newPass: string,
    confirmPass: string,
    token?: string, // for email reset
    phoneNumber?: string, // optional for phone reset
    code?: string, // short numeric code
    ipAddress?: string,
  ) {
    console.log('resetPassword called with:', {
      newPass,
      confirmPass,
      token,
      phoneNumber,
      code,
    });

    if (newPass !== confirmPass) {
      console.log('Passwords do not match');
      throw new HttpException('Passwords do not match', HttpStatus.BAD_REQUEST);
    }

    // Normalize inputs

    const normalizedCode = code?.trim();
    const normalizedToken = token?.trim();

    let user: User | null = null;

    // Email reset
    if (normalizedToken) {
      console.log('Looking for user by email token:', normalizedToken);
      user = await this.prisma.user.findFirst({
        where: {
          resetToken: normalizedToken,
          resetTokenExpiry: { gte: new Date() },
        },
      });

      if (!user) {
        console.log('No user found with this email token or token expired');
        throw new HttpException(
          'Invalid or expired token',
          HttpStatus.BAD_REQUEST,
        );
      }
      console.log('User found by token:', user.userId, user.email);

      // Phone reset
    } else if (normalizedCode) {
      console.log('Looking for user by code only:', normalizedCode);
      user = await this.prisma.user.findFirst({
        where: {
          resetToken: normalizedCode,
          resetTokenExpiry: { gte: new Date() },
        },
      });

      if (!user) {
        console.log('No user found with this code or code expired');
        throw new HttpException(
          'Invalid or expired code',
          HttpStatus.BAD_REQUEST,
        );
      }
      console.log('User found by code:', user.userId, user.phoneNumber);
    } else {
      console.log('Invalid request: missing token or code');
      throw new HttpException('Invalid request', HttpStatus.BAD_REQUEST);
    }

    // Hash new password
    const hashedNew = await bcrypt.hash(newPass, 10);

    // Update user password & clear token
    await this.prisma.user.update({
      where: { userId: user.userId },
      data: {
        password: hashedNew,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });
    console.log('Password updated successfully for user:', user.userId);

    // Send confirmation notification
    const timestamp = new Date().toLocaleString('fr-FR', {
      timeZone: 'Europe/Paris',
    });
    try {
      if (user.email) {
        console.log('Sending email confirmation to:', user.email);
        await this.mailService.sendPasswordChangeConfirmationEmail(
          user.email,
          timestamp,
          ipAddress,
        );
      } else if (user.phoneNumber) {
        console.log('Sending SMS confirmation to:', user.phoneNumber);
        const apiKey = process.env.WINSMS_API_KEY;
        const from = 'SmartFarmTN';
        const smsText = encodeURIComponent(
          `Votre mot de passe a été modifié avec succès le ${timestamp}`,
        );
        await axios.get(
          `https://www.winsmspro.com/sms/sms/api?action=send-sms&api_key=${apiKey}&to=216${user.phoneNumber}&from=${from}&sms=${smsText}`,
        );
      }
    } catch (notificationError) {
      console.error(
        'Failed to send password change confirmation:',
        notificationError,
      );
    }

    console.log('Password reset successful for user:', user.userId);
    return { message: 'Password reset successful' };
  }
}
