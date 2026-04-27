import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateGuardianLinkDto {
  @ApiProperty()
  @IsUUID()
  parentUserId: string;

  @ApiProperty()
  @IsUUID()
  playerProfileId: string;
}
