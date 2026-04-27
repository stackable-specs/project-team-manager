import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';
import { EventType } from '../entities/event.entity';

export class CreateEventDto {
  @ApiProperty({ example: 'vs. Blue Tigers' })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({ enum: EventType })
  @IsEnum(EventType)
  type: EventType;

  @ApiProperty({ example: '2025-10-05T14:00:00Z' })
  @IsDateString()
  startsAt: string;

  @ApiPropertyOptional({ example: '2025-10-05T16:00:00Z' })
  @IsOptional()
  @IsDateString()
  endsAt?: string;

  @ApiProperty({ example: 'some-season-uuid' })
  @IsUUID()
  seasonId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  opponent?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'iCal RRULE string for recurring events' })
  @IsOptional()
  @IsString()
  recurrenceRule?: string;
}
