import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventType } from '../entities/event.entity';

export class EventResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  teamId: string;

  @ApiProperty({ format: 'uuid' })
  seasonId: string;

  @ApiProperty({ enum: EventType })
  type: EventType;

  @ApiProperty()
  title: string;

  @ApiProperty()
  startsAt: Date;

  @ApiPropertyOptional({ nullable: true })
  endsAt: Date | null;

  @ApiPropertyOptional({ nullable: true })
  location: string | null;

  @ApiPropertyOptional({ nullable: true })
  opponent: string | null;

  @ApiPropertyOptional({ nullable: true })
  notes: string | null;

  @ApiPropertyOptional({ nullable: true })
  recurrenceRule: string | null;

  @ApiPropertyOptional({ nullable: true })
  parentEventId: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  version: number;

  @ApiPropertyOptional({ type: [String], default: [] })
  warnings: string[];
}
