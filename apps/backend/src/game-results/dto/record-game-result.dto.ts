import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class RecordGameResultDto {
  @ApiProperty()
  @IsInt()
  @Min(0)
  homeScore: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  opponentScore: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
