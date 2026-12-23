import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({ example: 'Site e-commerce' })
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class CreateEnvironmentDto {
  @ApiProperty({ example: 'prod' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  projectId: number;
}