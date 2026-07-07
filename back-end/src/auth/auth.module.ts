import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from 'nestjs-prisma';
import { JwtStrategy } from './jwt.strategy';
import { MailService } from 'src/mail/mail.service';


@Module({
  imports: [
    JwtModule.register({
      
      secret: process.env.SECRET_KEY, 
      signOptions: { expiresIn: '15 minutes', },

    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, PrismaService,JwtStrategy,MailService],
  exports:[AuthService,JwtStrategy],
})
export class AuthModule {}
