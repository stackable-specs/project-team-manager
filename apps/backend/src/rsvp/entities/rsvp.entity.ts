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

export enum RsvpStatus {
  GOING = 'going',
  NOT_GOING = 'not_going',
  MAYBE = 'maybe',
}

@Entity('rsvps')
@Unique(['eventId', 'playerProfileId'])
export class RsvpEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  eventId: string;

  @Column()
  playerProfileId: string;

  @Column()
  respondedByUserId: string;

  @Column({ type: 'enum', enum: RsvpStatus })
  status: RsvpStatus;

  @CreateDateColumn()
  respondedAt: Date;

  @ManyToOne('EventEntity', 'rsvps')
  event: EventEntity;

  @ManyToOne('PlayerProfileEntity', 'rsvps')
  playerProfile: PlayerProfileEntity;
}
