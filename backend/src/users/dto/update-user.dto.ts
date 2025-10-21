import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, Matches } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    description: 'New display name',
    required: false,
  })
  @IsOptional()
  @IsString()
  displayName?: string;

  @ApiProperty({
    description: 'URL photo of user',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(https?:\/\/|data:)/, {
    message: 'photoUrl must be a valid URL or data URL',
  })
  photoUrl?: string;
}
