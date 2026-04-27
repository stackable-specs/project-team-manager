import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsUUID } from 'class-validator';
import { RsvpStatus } from '../entities/rsvp.entity';

export class UpsertRsvpDto {
  @ApiProperty()
  @IsUUID()
  playerProfileId: string;

  @ApiProperty({ enum: RsvpStatus })
  @IsEnum(RsvpStatus)
  status: RsvpStatus;
}
