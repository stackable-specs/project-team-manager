import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { MembershipEntity } from '../../memberships/entities/membership.entity';
import type { SeasonEntity } from '../../seasons/entities/season.entity';

@Entity('teams')
export class TeamEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  sport: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany('MembershipEntity', 'team')
  memberships: MembershipEntity[];

  @OneToMany('SeasonEntity', 'team')
  seasons: SeasonEntity[];
}
