import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembershipEntity } from '../memberships/entities/membership.entity';
import { MembershipsModule } from '../memberships/memberships.module';
import { InvitesController } from './invites.controller';
import { InvitesService } from './invites.service';
import { InviteEntity } from './entities/invite.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InviteEntity, MembershipEntity]), MembershipsModule],
  controllers: [InvitesController],
  providers: [InvitesService],
})
export class InvitesModule {}
