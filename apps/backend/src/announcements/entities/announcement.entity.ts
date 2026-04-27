import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum AnnouncementAudience {
  ALL = 'all',
  PLAYERS = 'players',
  PARENTS = 'parents',
}

@Entity('announcements')
export class AnnouncementEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  teamId: string;

  @Column()
  authorUserId: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'enum', enum: AnnouncementAudience })
  audience: AnnouncementAudience;

  @Column({ default: false })
  urgent: boolean;

  @CreateDateColumn()
  publishedAt: Date;
}
