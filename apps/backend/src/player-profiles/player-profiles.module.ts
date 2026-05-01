import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembershipsModule } from '../memberships/memberships.module';
import { UserEntity } from '../users/entities/user.entity';
import { PlayerProfilesController } from './player-profiles.controller';
import { PlayerProfilesService } from './player-profiles.service';
import { PlayerProfileEntity } from './entities/player-profile.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PlayerProfileEntity, UserEntity]), MembershipsModule],
  controllers: [PlayerProfilesController],
  providers: [PlayerProfilesService],
  exports: [PlayerProfilesService],
})
export class PlayerProfilesModule {}
