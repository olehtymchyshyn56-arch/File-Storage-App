import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateFolderDto {
  @ApiProperty({
    description: 'New folder name',
    required: false,
    example: 'Updated folder name',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Is folder public',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
