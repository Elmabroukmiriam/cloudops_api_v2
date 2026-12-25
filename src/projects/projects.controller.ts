import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { Prisma, Role } from '@prisma/client';
import { Roles } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';
import {
  AddMemberDto, CreateEnvironmentDto, CreateProjectDto,
  UpdateEnvironmentDto, UpdateProjectDto,
} from './dto';

@Controller()
export class ProjectsController {
  constructor(private prisma: PrismaService) {}

  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'search', required: false })
  @Get('projects')
  async findProjects(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    const currentPage = Number(page) || 1;
    const take = Number(limit) || 10;
    const where: Prisma.ProjectWhereInput = search
      ? { name: { contains: search, mode: 'insensitive' } }
      : {};
    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: { environments: true },
        skip: (currentPage - 1) * take,
        take,
        orderBy: { id: 'asc' },
      }),
      this.prisma.project.count({ where }),
    ]);
    return { data, total, page: currentPage, limit: take };
  }

  @Get('projects/:id')
  findProject(@Param('id', ParseIntPipe) id: number) {
    return this.prisma.project.findUniqueOrThrow({
      where: { id },
      include: {
        environments: true,
        members: {
          include: { user: { select: { id: true, fullName: true, email: true, role: true } } },
        },
      },
    });
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post('projects')
  createProject(@Body() dto: CreateProjectDto) {
    return this.prisma.project.create({ data: dto });
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Patch('projects/:id')
  updateProject(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProjectDto) {
    return this.prisma.project.update({ where: { id }, data: dto });
  }

  @Roles(Role.ADMIN)
  @Delete('projects/:id')
  removeProject(@Param('id', ParseIntPipe) id: number) {
    return this.prisma.project.delete({ where: { id } });
  }

  @Roles(Role.ADMIN)
  @Post('projects/:id/members')
  addMember(@Param('id', ParseIntPipe) projectId: number, @Body() dto: AddMemberDto) {
    return this.prisma.projectMember.create({ data: { projectId, userId: dto.userId } });
  }

  @Roles(Role.ADMIN)
  @Delete('projects/:id/members/:userId')
  removeMember(
    @Param('id', ParseIntPipe) projectId: number,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    return this.prisma.projectMember.delete({
      where: { userId_projectId: { userId, projectId } },
    });
  }

  @ApiQuery({ name: 'projectId', required: false })
  @Get('environments')
  findEnvironments(@Query('projectId') projectId?: string) {
    return this.prisma.environment.findMany({
      where: { projectId: Number(projectId) || undefined },
      orderBy: { id: 'asc' },
    });
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Post('environments')
  createEnvironment(@Body() dto: CreateEnvironmentDto) {
    return this.prisma.environment.create({ data: dto });
  }

  @Roles(Role.ADMIN, Role.DEVOPS)
  @Patch('environments/:id')
  updateEnvironment(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEnvironmentDto) {
    return this.prisma.environment.update({ where: { id }, data: dto });
  }

  @Roles(Role.ADMIN)
  @Delete('environments/:id')
  removeEnvironment(@Param('id', ParseIntPipe) id: number) {
    return this.prisma.environment.delete({ where: { id } });
  }
}