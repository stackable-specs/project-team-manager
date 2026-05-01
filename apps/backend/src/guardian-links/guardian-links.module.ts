import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembershipsModule } from '../memberships/memberships.module';
import { PlayerProfileEntity } from '../player-profiles/entities/player-profile.entity';
import { UserEntity } from '../users/entities/user.entity';
import { GuardianLinksController } from './guardian-links.controller';
import { GuardianLinksService } from './guardian-links.service';
import { GuardianLinkEntity } from './entities/guardian-link.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([GuardianLinkEntity, PlayerProfileEntity, UserEntity]),
    MembershipsModule,
  ],
  controllers: [GuardianLinksController],
  providers: [GuardianLinksService],
  exports: [GuardianLinksService],
})
export class GuardianLinksModule {}
