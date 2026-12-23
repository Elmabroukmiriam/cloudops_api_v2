import { ApiProperty } from '@nestjs/swagger';
import { MetricType } from '@prisma/client';
import { IsEnum, IsInt, IsNumber, Max, Min } from 'class-validator';

export class CreateMetricDto {
  @ApiProperty({ enum: MetricType, example: 'CPU' })
  @IsEnum(MetricType)
  type: MetricType;

  @ApiProperty({ example: 75 })
  @IsNumber()
  @Min(0)
  @Max(100)
  value: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  serverId: number;
}