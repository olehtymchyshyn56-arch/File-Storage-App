import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateFolderDto {
  @ApiProperty({
    description: 'Folder name',
    example: 'My documents',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'ID parent folder (for nesting)',
    required: false,
    example: 'root-folder-id',
  })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiProperty({
    description: 'Is folder public',
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
