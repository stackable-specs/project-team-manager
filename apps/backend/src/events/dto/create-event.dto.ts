import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EventType } from '../entities/event.entity';
import { IsEndAfterStart } from '../validators/end-after-start.validator';

export class CreateEventDto {
  @ApiProperty({ example: 'vs. Blue Tigers' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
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
  @IsEndAfterStart({ message: 'endsAt must be after startsAt' })
  endsAt?: string;

  @ApiProperty({ example: 'some-season-uuid' })
  @IsUUID()
  seasonId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  opponent?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ApiPropertyOptional({ description: 'iCal RRULE string for recurring events' })
  @IsOptional()
  @IsString()
  recurrenceRule?: string;
}
