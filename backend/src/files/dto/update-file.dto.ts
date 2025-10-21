import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateFileDto {
  @ApiProperty({
    description: 'New file name',
    required: false,
    example: 'New file name.pdf',
  })
  @IsOptional()
  @IsString()
  name?: string;
}
