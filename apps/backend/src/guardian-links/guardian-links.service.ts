import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipRole } from '../memberships/entities/membership.entity';
import { PlayerProfileEntity } from '../player-profiles/entities/player-profile.entity';
import { UserEntity } from '../users/entities/user.entity';
import type { CreateGuardianLinkDto } from './dto/create-guardian-link.dto';
import { GuardianLinkEntity } from './entities/guardian-link.entity';

@Injectable()
export class GuardianLinksService {
  constructor(
    @InjectRepository(GuardianLinkEntity)
    private readonly linkRepo: Repository<GuardianLinkEntity>,
    @InjectRepository(PlayerProfileEntity)
    private readonly profileRepo: Repository<PlayerProfileEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    private readonly membershipsService: MembershipsService,
  ) {}

  async create(
    teamId: string,
    dto: CreateGuardianLinkDto,
    actorId: string,
  ): Promise<GuardianLinkEntity> {
    const role = await this.membershipsService.findRoleInTeam(actorId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can link guardians to players');
    }

    const parentUser = await this.userRepo.findOneBy({ id: dto.parentUserId });
    if (!parentUser) throw new NotFoundException('Parent user not found');

    const playerProfile = await this.profileRepo.findOneBy({ id: dto.playerProfileId });
    if (!playerProfile) throw new NotFoundException('Player profile not found');

    const existing = await this.linkRepo.findOneBy({
      parentUserId: dto.parentUserId,
      playerProfileId: dto.playerProfileId,
    });
    if (existing) throw new ConflictException('Guardian already linked to this player');

    const link = this.linkRepo.create(dto);
    return this.linkRepo.save(link);
  }

  async findForPlayer(playerProfileId: string): Promise<GuardianLinkEntity[]> {
    return this.linkRepo.find({ where: { playerProfileId } });
  }

  async findLinkedPlayers(parentUserId: string, teamId: string): Promise<GuardianLinkEntity[]> {
    const role = await this.membershipsService.findRoleInTeam(parentUserId, teamId);
    if (role === null) {
      throw new ForbiddenException('Not a member of this team');
    }
    return this.linkRepo.find({
      where: { parentUserId, playerProfile: { teamId } },
      relations: ['playerProfile'],
    });
  }
}
