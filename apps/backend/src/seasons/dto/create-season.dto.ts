import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString, MinLength } from 'class-validator';

export class CreateSeasonDto {
  @ApiProperty({ example: 'Fall 2025' })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiProperty({ example: '2025-09-01' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2025-12-15' })
  @IsDateString()
  endDate: string;
}
