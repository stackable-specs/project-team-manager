import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { MembershipRole } from '../../memberships/entities/membership.entity';

export class CreateInviteDto {
  @ApiProperty({ enum: [MembershipRole.PLAYER, MembershipRole.PARENT] })
  @IsEnum([MembershipRole.PLAYER, MembershipRole.PARENT])
  role: MembershipRole.PLAYER | MembershipRole.PARENT;
}
