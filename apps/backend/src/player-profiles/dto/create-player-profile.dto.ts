import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreatePlayerProfileDto {
  @ApiProperty({ description: 'User ID of the player' })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  jerseyNumber?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  position?: string;
}
