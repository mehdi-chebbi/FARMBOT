import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Global, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly prisma: PrismaService) {
      super({
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        ignoreExpiration: false,
        secretOrKey: process.env.SECRET_KEY,
      });
    }
    async validate(payload: any) {
      const{email}=payload;
      if(!email && !payload.phoneNumber){
        throw new HttpException('invalid token', HttpStatus.UNAUTHORIZED);
      }
      if(payload.phoneNumber){
        const user = await this.prisma.user.findUnique({
          where: {
            phoneNumber: payload.phoneNumber,
            isConfirmed: true,
          },
        });
         if (!user) {
          throw new HttpException('invalid token', HttpStatus.UNAUTHORIZED);
        } else {
          return user;
        }
      }
      if(email){
        const user = await this.prisma.user.findUnique({
          where: {
            email: payload.email,
             isConfirmed: true,
          },
        });
        if (!user) {
          throw new HttpException('invalid token', HttpStatus.UNAUTHORIZED);
        } else {
          return user;
        }
      }
        
}
}
