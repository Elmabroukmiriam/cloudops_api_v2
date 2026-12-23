import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';

const publicFields = { id: true, email: true, fullName: true, role: true };

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const isFirst = (await this.prisma.user.count()) === 0;
    return this.prisma.user.create({
      data: {
        email: dto.email,
        fullName: dto.fullName,
        password: await bcrypt.hash(dto.password, 10),
        role: isFirst ? Role.ADMIN : Role.VIEWER,
      },
      select: publicFields,
    });
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    const payload = { sub: user.id, email: user.email, role: user.role };
    return { access_token: await this.jwt.signAsync(payload) };
  }

  me(id: number) {
    return this.prisma.user.findUniqueOrThrow({ where: { id }, select: publicFields });
  }
}