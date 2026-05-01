import { MiddlewareConsumer, Module, type NestModule, RequestMethod } from '@nestjs/common';
import { SanitizeBodyMiddleware } from './common/middleware/sanitize-body.middleware';
import { ConfigModule } from '@nestjs/config';
import { AnnouncementsModule } from './announcements/announcements.module';
import { AttendanceModule } from './attendance/attendance.module';
import { AuthModule } from './auth/auth.module';
import { configuration } from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { EventsModule } from './events/events.module';
import { GameResultsModule } from './game-results/game-results.module';
import { GuardianLinksModule } from './guardian-links/guardian-links.module';
import { HealthModule } from './health/health.module';
import { InvitesModule } from './invites/invites.module';
import { MembershipsModule } from './memberships/memberships.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PlayerProfilesModule } from './player-profiles/player-profiles.module';
import { RsvpModule } from './rsvp/rsvp.module';
import { SeasonsModule } from './seasons/seasons.module';
import { TeamsModule } from './teams/teams.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    DatabaseModule,
    HealthModule,
    AuthModule,
    UsersModule,
    TeamsModule,
    MembershipsModule,
    SeasonsModule,
    EventsModule,
    PlayerProfilesModule,
    GuardianLinksModule,
    RsvpModule,
    AttendanceModule,
    GameResultsModule,
    AnnouncementsModule,
    NotificationsModule,
    InvitesModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(SanitizeBodyMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
