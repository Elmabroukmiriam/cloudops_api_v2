import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({ example: 'Site e-commerce' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Boutique en ligne', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}

export class CreateEnvironmentDto {
  @ApiProperty({ example: 'staging' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  projectId: number;
}

export class UpdateEnvironmentDto extends PartialType(CreateEnvironmentDto) {}

export class AddMemberDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  userId: number;
}