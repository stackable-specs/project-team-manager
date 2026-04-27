import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { UserEntity } from '../../users/entities/user.entity';
import type { GuardianLinkEntity } from '../../guardian-links/entities/guardian-link.entity';
import type { RsvpEntity } from '../../rsvp/entities/rsvp.entity';
import type { AttendanceRecordEntity } from '../../attendance/entities/attendance-record.entity';

@Entity('player_profiles')
@Unique(['teamId', 'userId'])
export class PlayerProfileEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  teamId: string;

  @Column()
  userId: string;

  @Column({ nullable: true })
  jerseyNumber: number;

  @Column({ nullable: true })
  position: string;

  @ManyToOne('UserEntity')
  user: UserEntity;

  @OneToMany('GuardianLinkEntity', 'playerProfile')
  guardianLinks: GuardianLinkEntity[];

  @OneToMany('RsvpEntity', 'playerProfile')
  rsvps: RsvpEntity[];

  @OneToMany('AttendanceRecordEntity', 'playerProfile')
  attendanceRecords: AttendanceRecordEntity[];
}
