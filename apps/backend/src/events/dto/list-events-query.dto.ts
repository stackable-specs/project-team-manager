import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class ListEventsQueryDto {
  @ApiPropertyOptional({
    description: 'ISO 8601 lower bound on startsAt (inclusive)',
    example: '2026-05-01T00:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({
    description: 'ISO 8601 upper bound on startsAt (inclusive)',
    example: '2026-05-31T23:59:59Z',
  })
  @IsOptional()
  @IsDateString()
  to?: string;
}
