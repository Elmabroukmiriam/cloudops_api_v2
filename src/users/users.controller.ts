import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { CurrentUser, Roles } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';

class UpdateRoleDto {
  @ApiProperty({ enum: Role, example: 'DEVOPS' })
  @IsEnum(Role)
  role: Role;
}

const publicFields = { id: true, email: true, fullName: true, role: true };

@Roles(Role.ADMIN)
@Controller('users')
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  findAll() {
    return this.prisma.user.findMany({ select: publicFields, orderBy: { id: 'asc' } });
  }

  @Patch(':id/role')
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() me: AuthUser,
  ) {
    if (id === me.sub) {
      throw new BadRequestException('Vous ne pouvez pas changer votre propre rôle');
    }
    return this.prisma.user.update({ where: { id }, data: { role: dto.role }, select: publicFields });
  }
}