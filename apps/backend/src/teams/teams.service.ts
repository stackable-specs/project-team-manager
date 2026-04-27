import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { MembershipEntity, MembershipRole } from '../memberships/entities/membership.entity';
import type { CreateTeamDto } from './dto/create-team.dto';
import { TeamEntity } from './entities/team.entity';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(TeamEntity)
    private readonly teamRepo: Repository<TeamEntity>,
    @InjectRepository(MembershipEntity)
    private readonly membershipRepo: Repository<MembershipEntity>,
  ) {}

  async create(dto: CreateTeamDto, creatorUserId: string): Promise<TeamEntity> {
    const team = this.teamRepo.create({ name: dto.name, sport: dto.sport });
    const saved = await this.teamRepo.save(team);

    const membership = this.membershipRepo.create({
      teamId: saved.id,
      userId: creatorUserId,
      role: MembershipRole.COACH,
    });
    await this.membershipRepo.save(membership);

    return saved;
  }

  async findAllForUser(userId: string): Promise<TeamEntity[]> {
    return this.teamRepo
      .createQueryBuilder('team')
      .innerJoin('team.memberships', 'membership', 'membership.userId = :userId', { userId })
      .getMany();
  }

  async findOne(id: string): Promise<TeamEntity> {
    const team = await this.teamRepo.findOne({ where: { id }, relations: ['memberships'] });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }
}
