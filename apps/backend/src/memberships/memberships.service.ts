import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { MembershipEntity, MembershipRole } from './entities/membership.entity';

@Injectable()
export class MembershipsService {
  constructor(
    @InjectRepository(MembershipEntity)
    private readonly membershipRepo: Repository<MembershipEntity>,
  ) {}

  async findForTeam(teamId: string): Promise<MembershipEntity[]> {
    return this.membershipRepo.find({
      where: { teamId },
      relations: ['user'],
    });
  }

  async findRoleInTeam(userId: string, teamId: string): Promise<MembershipRole | null> {
    const m = await this.membershipRepo.findOneBy({ userId, teamId });
    return m?.role ?? null;
  }

  async updateRole(
    actorId: string,
    teamId: string,
    targetMembershipId: string,
    role: MembershipRole,
  ): Promise<MembershipEntity> {
    const actor = await this.membershipRepo.findOneBy({ userId: actorId, teamId });
    if (!actor || actor.role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can change member roles');
    }

    const target = await this.membershipRepo.findOneBy({ id: targetMembershipId, teamId });
    if (!target) throw new NotFoundException('Membership not found');

    if (target.userId === actorId) {
      throw new ForbiddenException('Cannot change your own role');
    }

    target.role = role;
    return this.membershipRepo.save(target);
  }
}
