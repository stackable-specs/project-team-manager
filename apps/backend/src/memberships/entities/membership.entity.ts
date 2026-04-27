import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { TeamEntity } from '../../teams/entities/team.entity';
import type { UserEntity } from '../../users/entities/user.entity';

export enum MembershipRole {
  COACH = 'coach',
  ASSISTANT_COACH = 'assistant_coach',
  TEAM_MANAGER = 'team_manager',
  SCOREKEEPER = 'scorekeeper',
  PLAYER = 'player',
  PARENT = 'parent',
}

@Entity('memberships')
@Unique(['teamId', 'userId'])
export class MembershipEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  teamId: string;

  @Column()
  userId: string;

  @Column({ type: 'enum', enum: MembershipRole })
  role: MembershipRole;

  @CreateDateColumn()
  joinedAt: Date;

  @ManyToOne('TeamEntity', 'memberships')
  team: TeamEntity;

  @ManyToOne('UserEntity', 'memberships')
  user: UserEntity;
}
