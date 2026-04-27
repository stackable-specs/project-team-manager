import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsUUID } from 'class-validator';

export class RecordAttendanceDto {
  @ApiProperty()
  @IsUUID()
  playerProfileId: string;

  @ApiProperty()
  @IsBoolean()
  present: boolean;
}
