import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import type { AttendanceRecordEntity } from '../../attendance/entities/attendance-record.entity';
import type { GameResultEntity } from '../../game-results/entities/game-result.entity';
import type { RsvpEntity } from '../../rsvp/entities/rsvp.entity';
import type { SeasonEntity } from '../../seasons/entities/season.entity';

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

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'timestamptz' })
  startsAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  endsAt: Date | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  location: string | null;

  @Column({ type: 'varchar', nullable: true })
  opponent: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  // BDR-006 owns the schema migration for these two columns
  @Column({ type: 'varchar', nullable: true })
  recurrenceRule: string | null;

  @Column({ type: 'varchar', nullable: true })
  parentEventId: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @VersionColumn()
  version: number;

  @ManyToOne('SeasonEntity', 'events')
  season: SeasonEntity;

  @OneToMany('RsvpEntity', 'event')
  rsvps: RsvpEntity[];

  @OneToMany('AttendanceRecordEntity', 'event')
  attendanceRecords: AttendanceRecordEntity[];

  @OneToMany('GameResultEntity', 'event')
  gameResults: GameResultEntity[];
}
