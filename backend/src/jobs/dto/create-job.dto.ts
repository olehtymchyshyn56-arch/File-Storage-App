import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum JobType {
  IMAGE_COMPRESSION = 'image_compression',
  IMAGE_THUMBNAIL = 'image_thumbnail',
  VIDEO_COMPRESSION = 'video_compression',
  VIDEO_THUMBNAIL = 'video_thumbnail',
  FILE_SCAN = 'file_scan',
}

export class ThumbnailSizeDto {
  @ApiProperty({
    description: 'Thumbnail width',
    example: 150,
  })
  @IsNumber()
  width: number;

  @ApiProperty({
    description: 'Thumbnail height',
    example: 150,
  })
  @IsNumber()
  height: number;

  @ApiProperty({
    description: 'Suffix for thumbnail file name',
    example: '_thumb',
  })
  @IsString()
  suffix: string;
}

export class CreateImageCompressionJobDto {
  @ApiProperty({
    description: 'ID file for compression',
    example: 'file-uuid-123',
  })
  @IsString()
  fileId: string;

  @ApiProperty({
    description: 'Compression quality (1-100)',
    example: 80,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  quality?: number;

  @ApiProperty({
    description: 'Maximum width',
    example: 1920,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxWidth?: number;

  @ApiProperty({
    description: 'Maximum height',
    example: 1080,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxHeight?: number;

  @ApiProperty({
    description: 'Output format',
    enum: ['jpeg', 'png', 'webp'],
    example: 'jpeg',
    required: false,
  })
  @IsOptional()
  @IsIn(['jpeg', 'png', 'webp'])
  format?: 'jpeg' | 'png' | 'webp';
}

export class CreateImageThumbnailJobDto {
  @ApiProperty({
    description: 'ID file for creating thumbnails',
    example: 'file-uuid-123',
  })
  @IsString()
  fileId: string;

  @ApiProperty({
    description: 'Thumbnail sizes',
    type: [ThumbnailSizeDto],
    example: [
      { width: 150, height: 150, suffix: '_thumb' },
      { width: 300, height: 300, suffix: '_small' },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ThumbnailSizeDto)
  sizes: ThumbnailSizeDto[];
}

export class CreateVideoCompressionJobDto {
  @ApiProperty({
    description: 'ID file for compression',
    example: 'file-uuid-123',
  })
  @IsString()
  fileId: string;

  @ApiProperty({
    description: 'Compression quality',
    enum: ['low', 'medium', 'high'],
    example: 'medium',
    required: false,
  })
  @IsOptional()
  @IsIn(['low', 'medium', 'high'])
  quality?: 'low' | 'medium' | 'high';

  @ApiProperty({
    description: 'Maximum width',
    example: 1920,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxWidth?: number;

  @ApiProperty({
    description: 'Maximum height',
    example: 1080,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxHeight?: number;

  @ApiProperty({
    description: 'Video bitrate',
    example: '1000k',
    required: false,
  })
  @IsOptional()
  @IsString()
  bitrate?: string;
}

export class CreateVideoThumbnailJobDto {
  @ApiProperty({
    description: 'ID file for creating thumbnails',
    example: 'file-uuid-123',
  })
  @IsString()
  fileId: string;

  @ApiProperty({
    description:
      'Time in seconds from the start of the video for creating a thumbnail',
    example: 5,
  })
  @IsNumber()
  timeOffset: number;

  @ApiProperty({
    description: 'Thumbnail sizes',
    type: [ThumbnailSizeDto],
    example: [
      { width: 320, height: 180, suffix: '_thumb' },
      { width: 640, height: 360, suffix: '_small' },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ThumbnailSizeDto)
  sizes: ThumbnailSizeDto[];
}

export class CreateFileScanJobDto {
  @ApiProperty({
    description: 'ID file for scanning',
    example: 'file-uuid-123',
  })
  @IsString()
  fileId: string;

  @ApiProperty({
    description: 'Scan type',
    enum: ['virus', 'malware', 'content'],
    example: 'virus',
    required: false,
  })
  @IsOptional()
  @IsIn(['virus', 'malware', 'content'])
  scanType?: 'virus' | 'malware' | 'content';
}
