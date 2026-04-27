import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike } from 'typeorm';
import type { QueryFailedError, Repository } from 'typeorm';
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
    const existing = await this.teamRepo.findOne({
      where: { creatorUserId, name: ILike(dto.name) },
    });
    if (existing) throw new ConflictException('A team with that name already exists');

    const team = this.teamRepo.create({ name: dto.name, sport: dto.sport, creatorUserId });
    let saved: TeamEntity;
    try {
      saved = await this.teamRepo.save(team);
    } catch (err) {
      if ((err as QueryFailedError & { code?: string }).code === '23505') {
        throw new ConflictException('A team with that name already exists');
      }
      throw err;
    }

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

  async findOne(id: string, userId: string): Promise<TeamEntity> {
    const team = await this.teamRepo
      .createQueryBuilder('team')
      .innerJoin('team.memberships', 'membership', 'membership.userId = :userId', { userId })
      .leftJoinAndSelect('team.memberships', 'allMemberships')
      .leftJoinAndSelect('allMemberships.user', 'user')
      .where('team.id = :id', { id })
      .getOne();

    if (!team) {
      // Distinguish 403 from 404: if the team exists at all, the user lacks access
      const exists = await this.teamRepo.findOne({ where: { id } });
      if (exists) throw new ForbiddenException('You are not a member of this team');
      throw new NotFoundException('Team not found');
    }

    return team;
  }

  async remove(id: string, userId: string): Promise<void> {
    const team = await this.teamRepo.findOne({ where: { id } });
    if (!team) throw new NotFoundException('Team not found');

    const membership = await this.membershipRepo.findOne({
      where: { teamId: id, userId, role: MembershipRole.COACH },
    });
    if (!membership) throw new ForbiddenException('Only a coach can delete this team');

    await this.teamRepo.softDelete(id);
  }
}
