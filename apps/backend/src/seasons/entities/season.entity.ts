import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { TeamEntity } from '../../teams/entities/team.entity';
import type { EventEntity } from '../../events/entities/event.entity';

@Entity('seasons')
export class SeasonEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  teamId: string;

  @Column()
  name: string;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date' })
  endDate: string;

  @Column({ default: false })
  archived: boolean;

  @ManyToOne('TeamEntity', 'seasons')
  team: TeamEntity;

  @OneToMany('EventEntity', 'season')
  events: EventEntity[];
}
