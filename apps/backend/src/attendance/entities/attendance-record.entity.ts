import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { EventEntity } from '../../events/entities/event.entity';
import type { PlayerProfileEntity } from '../../player-profiles/entities/player-profile.entity';

@Entity('attendance_records')
@Unique(['eventId', 'playerProfileId'])
export class AttendanceRecordEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  eventId: string;

  @Column()
  playerProfileId: string;

  @Column()
  present: boolean;

  @Column()
  recordedByUserId: string;

  @CreateDateColumn()
  recordedAt: Date;

  @ManyToOne('EventEntity', 'attendanceRecords')
  event: EventEntity;

  @ManyToOne('PlayerProfileEntity', 'attendanceRecords')
  playerProfile: PlayerProfileEntity;
}
