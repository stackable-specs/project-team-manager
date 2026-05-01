import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, IsUUID, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';

export class CreatePlayerProfileDto {
  @ApiProperty({ description: 'User ID of the player' })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional()
  @ValidateIf((_, v) => v !== undefined)
  @IsInt()
  @Min(0)
  @Max(999)
  jerseyNumber?: number;

  @ApiPropertyOptional()
  @ValidateIf((_, v) => v !== undefined)
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  @Matches(/^[\w\s\-\.]+$/, { message: 'position contains invalid characters' })
  position?: string;
}
