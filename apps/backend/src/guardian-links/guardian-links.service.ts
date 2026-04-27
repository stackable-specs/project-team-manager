import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipRole } from '../memberships/entities/membership.entity';
import type { CreateGuardianLinkDto } from './dto/create-guardian-link.dto';
import { GuardianLinkEntity } from './entities/guardian-link.entity';

@Injectable()
export class GuardianLinksService {
  constructor(
    @InjectRepository(GuardianLinkEntity)
    private readonly linkRepo: Repository<GuardianLinkEntity>,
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

  async findLinkedPlayers(parentUserId: string): Promise<GuardianLinkEntity[]> {
    return this.linkRepo.find({
      where: { parentUserId },
      relations: ['playerProfile'],
    });
  }
}
