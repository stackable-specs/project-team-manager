import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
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

  @Column({ length: 100 })
  name: string;

  @Column()
  creatorUserId: string;

  @Column({ nullable: true })
  sport: string;

  @CreateDateColumn()
  createdAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;

  @OneToMany('MembershipEntity', 'team')
  memberships: MembershipEntity[];

  @OneToMany('SeasonEntity', 'team')
  seasons: SeasonEntity[];
}
