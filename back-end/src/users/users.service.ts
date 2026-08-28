import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'nestjs-prisma';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private jwtService: JwtService,
  ) {}
  create(createUserDto: CreateUserDto) {
    return this.prisma.user.create({ data: createUserDto });
  }

  async findAll() {
    return await this.prisma.user.findMany();
  }

  async findOne(id: number) {
    return await this.prisma.user.findUnique({ where: { userId: id } });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.prisma.user.update({
        where: { userId: id },
        data: updateUserDto,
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

      const { password, ...rest } = updateUserDto;

      const token = await this.jwtService.signAsync(
        { userId: id, ...rest },
        { secret: process.env.SECRET_KEY, expiresIn: '15 minutes' },
      );

      return { access_token: token };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const target = error.meta?.target as string[] | undefined;

        if (Array.isArray(target)) {
          if (target.includes('email')) {
            throw new BadRequestException('Email already in use');
          }
          if (target.includes('phoneNumber')) {
            throw new BadRequestException('Phone number already in use');
          }
        }

        throw new BadRequestException(
          `Duplicate value for unique field: ${target?.join(', ')}`,
        );
      }

      throw new BadRequestException(error.message);
    }
  }

  async updatePassword(id: number, oldPassword: string, newPassword: string) {
    // 1. Find user
    const user = await this.prisma.user.findUnique({ where: { userId: id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 2. Verify old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Old password is incorrect');
    }

    // 3. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 4. Update user
    return await this.prisma.user.update({
      where: { userId: id },
      data: { password: hashedPassword },
    });
  }
  async updateByAdmin(userId: number, updateUserDto: UpdateUserDto) {
    const { password, ...rest } = updateUserDto;
    let dataToUpdate: any = { ...rest };
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      dataToUpdate = { ...dataToUpdate, password: hashedPassword };
    }
    return await this.prisma.user.update({
      where: { userId: userId },
      data: dataToUpdate,
    });
  }

  remove(id: number) {
    return this.prisma.user.delete({ where: { userId: id } });
  }
}
