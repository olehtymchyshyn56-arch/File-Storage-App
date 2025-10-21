import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export enum PermissionLevel {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
}

export class SharePermissionDto {
  @ApiProperty({
    description: 'Email user to share access with',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Access level',
    enum: PermissionLevel,
    example: PermissionLevel.VIEW,
  })
  @IsEnum(PermissionLevel)
  permission: PermissionLevel;

  @ApiProperty({
    description: 'ID file to share access with',
    required: false,
    example: 'file-id-123',
  })
  @IsOptional()
  @IsString()
  fileId?: string;

  @ApiProperty({
    description: 'ID folder to share access with',
    required: false,
    example: 'folder-id-123',
  })
  @IsOptional()
  @IsString()
  folderId?: string;

  @ApiProperty({
    description: 'Share access recursively to all elements in the folder',
    required: false,
    default: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  recursive?: boolean;
}
