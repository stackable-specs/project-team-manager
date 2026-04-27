import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import type { PlayerProfileEntity } from '../../player-profiles/entities/player-profile.entity';

@Entity('guardian_links')
@Unique(['parentUserId', 'playerProfileId'])
export class GuardianLinkEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  parentUserId: string;

  @Column()
  playerProfileId: string;

  @ManyToOne('PlayerProfileEntity', 'guardianLinks')
  playerProfile: PlayerProfileEntity;
}
