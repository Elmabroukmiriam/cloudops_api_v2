import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServerDto, UpdateServerDto } from './dto';

@Injectable()
export class ServersService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateServerDto) {
    return this.prisma.server.create({ data: dto });
  }

  async findAll(page: number, limit: number, search?: string) {
    const where: Prisma.ServerWhereInput = search
      ? { name: { contains: search, mode: 'insensitive' } }
      : {};
    const [data, total] = await Promise.all([
      this.prisma.server.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.server.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  findOne(id: number) {
    return this.prisma.server.findUniqueOrThrow({
      where: { id },
      include: { applications: true },
    });
  }

  update(id: number, dto: UpdateServerDto) {
    return this.prisma.server.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.server.delete({ where: { id } });
  }
}