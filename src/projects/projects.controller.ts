import { Body, Controller, Get, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnvironmentDto, CreateProjectDto } from './dto';

@Controller()
export class ProjectsController {
  constructor(private prisma: PrismaService) {}

  @Get('projects')
  findProjects() {
    return this.prisma.project.findMany({ include: { environments: true } });
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post('projects')
  createProject(@Body() dto: CreateProjectDto) {
    return this.prisma.project.create({ data: dto });
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post('environments')
  createEnvironment(@Body() dto: CreateEnvironmentDto) {
    return this.prisma.environment.create({ data: dto });
  }
}