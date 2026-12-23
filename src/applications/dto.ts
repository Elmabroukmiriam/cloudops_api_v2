import { ApiProperty, PartialType } from '@nestjs/swagger';
import { AppStatus } from '@prisma/client';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ example: 'api-gateway' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '1.0.0' })
  @IsString()
  @IsNotEmpty()
  version: string;

  @ApiProperty({ enum: AppStatus, required: false })
  @IsOptional()
  @IsEnum(AppStatus)
  status?: AppStatus;

  @ApiProperty({ example: 1 })
  @IsInt()
  serverId: number;
}

export class UpdateApplicationDto extends PartialType(CreateApplicationDto) {}