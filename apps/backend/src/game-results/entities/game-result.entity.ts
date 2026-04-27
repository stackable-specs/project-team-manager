import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import type { EventEntity } from '../../events/entities/event.entity';

export enum GameOutcome {
  WIN = 'win',
  LOSS = 'loss',
  TIE = 'tie',
}

@Entity('game_results')
@Unique(['eventId'])
export class GameResultEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  eventId: string;

  @Column({ type: 'int' })
  homeScore: number;

  @Column({ type: 'int' })
  opponentScore: number;

  @Column({ type: 'enum', enum: GameOutcome })
  outcome: GameOutcome;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @ManyToOne('EventEntity', 'gameResults')
  event: EventEntity;
}
