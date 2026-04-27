import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnnouncementEntity } from '../announcements/entities/announcement.entity';
import { AttendanceRecordEntity } from '../attendance/entities/attendance-record.entity';
import { EventEntity } from '../events/entities/event.entity';
import { GameResultEntity } from '../game-results/entities/game-result.entity';
import { GuardianLinkEntity } from '../guardian-links/entities/guardian-link.entity';
import { InviteEntity } from '../invites/entities/invite.entity';
import { MembershipEntity } from '../memberships/entities/membership.entity';
import { NotificationEntity } from '../notifications/entities/notification.entity';
import { PlayerProfileEntity } from '../player-profiles/entities/player-profile.entity';
import { RsvpEntity } from '../rsvp/entities/rsvp.entity';
import { SeasonEntity } from '../seasons/entities/season.entity';
import { TeamEntity } from '../teams/entities/team.entity';
import { UserEntity } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('database.url'),
        entities: [
          UserEntity,
          TeamEntity,
          MembershipEntity,
          SeasonEntity,
          EventEntity,
          PlayerProfileEntity,
          GuardianLinkEntity,
          RsvpEntity,
          AttendanceRecordEntity,
          GameResultEntity,
          AnnouncementEntity,
          NotificationEntity,
          InviteEntity,
        ],
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
  ],
})
export class DatabaseModule {}
