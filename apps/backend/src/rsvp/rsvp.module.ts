import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsModule } from '../events/events.module';
import { GuardianLinksModule } from '../guardian-links/guardian-links.module';
import { MembershipsModule } from '../memberships/memberships.module';
import { PlayerProfilesModule } from '../player-profiles/player-profiles.module';
import { RsvpController } from './rsvp.controller';
import { RsvpService } from './rsvp.service';
import { RsvpEntity } from './entities/rsvp.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([RsvpEntity]),
    EventsModule,
    MembershipsModule,
    PlayerProfilesModule,
    GuardianLinksModule,
  ],
  controllers: [RsvpController],
  providers: [RsvpService],
})
export class RsvpModule {}
