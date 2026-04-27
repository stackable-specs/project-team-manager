import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { SeasonEntity } from '../../seasons/entities/season.entity';
import type { RsvpEntity } from '../../rsvp/entities/rsvp.entity';
import type { AttendanceRecordEntity } from '../../attendance/entities/attendance-record.entity';
import type { GameResultEntity } from '../../game-results/entities/game-result.entity';

export enum EventType {
  GAME = 'game',
  PRACTICE = 'practice',
  MEETING = 'meeting',
  OTHER = 'other',
}

@Entity('events')
export class EventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  teamId: string;

  @Column()
  seasonId: string;

  @Column({ type: 'enum', enum: EventType })
  type: EventType;

  @Column()
  title: string;

  @Column({ type: 'timestamptz' })
  startsAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  endsAt: Date;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  opponent: string;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @Column({ nullable: true })
  recurrenceRule: string;

  @Column({ nullable: true })
  parentEventId: string;

  @ManyToOne('SeasonEntity', 'events')
  season: SeasonEntity;

  @OneToMany('RsvpEntity', 'event')
  rsvps: RsvpEntity[];

  @OneToMany('AttendanceRecordEntity', 'event')
  attendanceRecords: AttendanceRecordEntity[];

  @OneToMany('GameResultEntity', 'event')
  gameResults: GameResultEntity[];
}
