import { ApiProperty } from '@nestjs/swagger';
import { MetricType, Severity } from '@prisma/client';
import { IsEnum, IsInt, IsNumber, Max, Min } from 'class-validator';

export class CreateAlertRuleDto {
  @ApiProperty({ enum: MetricType, example: 'CPU' })
  @IsEnum(MetricType)
  metric: MetricType;

  @ApiProperty({ example: 80 })
  @IsNumber()
  @Min(0)
  @Max(100)
  threshold: number;

  @ApiProperty({ enum: Severity, example: 'HIGH' })
  @IsEnum(Severity)
  severity: Severity;

  @ApiProperty({ example: 1 })
  @IsInt()
  serverId: number;
}