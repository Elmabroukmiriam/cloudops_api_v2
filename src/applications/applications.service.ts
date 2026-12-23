import { Injectable } from '@nestjs/common';
import { AppStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto, UpdateApplicationDto } from './dto';

const withEnvironment = { server: { include: { environment: true } } };

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateApplicationDto) {
    return this.prisma.application.create({ data: dto });
  }

  async findAll(
    page: number,
    limit: number,
    search?: string,
    serverId?: number,
    status?: AppStatus,
  ) {
    const where: Prisma.ApplicationWhereInput = { serverId, status };
    if (search) where.name = { contains: search, mode: 'insensitive' };
    const [data, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        include: withEnvironment,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.application.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  findOne(id: number) {
    return this.prisma.application.findUniqueOrThrow({
      where: { id },
      include: withEnvironment,
    });
  }

  update(id: number, dto: UpdateApplicationDto) {
    return this.prisma.application.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.application.delete({ where: { id } });
  }
}