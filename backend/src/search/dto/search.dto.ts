import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsNumberString } from 'class-validator';
import { Transform } from 'class-transformer';

export enum SearchType {
  ALL = 'ALL',
  FILES = 'FILES',
  FOLDERS = 'FOLDERS',
}

export class SearchDto {
  @ApiProperty({
    description: 'Search query',
    example: 'document',
  })
  @IsString()
  @Transform(({ value }: { value: string }) => value?.trim())
  query: string;

  @ApiProperty({
    description: 'Search type',
    enum: SearchType,
    required: false,
    default: SearchType.ALL,
    example: SearchType.ALL,
  })
  @IsOptional()
  @IsEnum(SearchType)
  type?: SearchType = SearchType.ALL;

  @ApiProperty({
    description: 'ID folder to search in a specific folder',
    required: false,
    example: 'folder-id-123',
  })
  @IsOptional()
  @IsString()
  folderId?: string;

  @ApiProperty({
    description: 'Number of results per page',
    required: false,
    default: '20',
    example: '20',
  })
  @IsOptional()
  @IsNumberString()
  limit?: string = '20';

  @ApiProperty({
    description: 'Page number (starting from 0)',
    required: false,
    default: '0',
    example: '0',
  })
  @IsOptional()
  @IsNumberString()
  page?: string = '0';
}
