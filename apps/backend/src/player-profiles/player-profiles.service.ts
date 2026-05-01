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
import type { CreatePlayerProfileDto } from './dto/create-player-profile.dto';
import type { UpdatePlayerProfileDto } from './dto/update-player-profile.dto';
import { PlayerProfileEntity } from './entities/player-profile.entity';
import { UserEntity } from '../users/entities/user.entity';

@Injectable()
export class PlayerProfilesService {
  constructor(
    @InjectRepository(PlayerProfileEntity)
    private readonly profileRepo: Repository<PlayerProfileEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    private readonly membershipsService: MembershipsService,
  ) {}

  async create(
    teamId: string,
    dto: CreatePlayerProfileDto,
    actorId: string,
  ): Promise<PlayerProfileEntity> {
    await this.requireCoach(actorId, teamId);

    const user = await this.userRepo.findOneBy({ id: dto.userId });
    if (!user) throw new NotFoundException('User not found');

    const existing = await this.profileRepo.findOneBy({ teamId, userId: dto.userId });
    if (existing) throw new ConflictException('Player already on this roster');

    const profile = this.profileRepo.create({ teamId, ...dto });
    return this.profileRepo.save(profile);
  }

  async update(
    id: string,
    teamId: string,
    dto: UpdatePlayerProfileDto,
    actorId: string,
  ): Promise<PlayerProfileEntity> {
    await this.requireCoach(actorId, teamId);
    const profile = await this.findOne(id, teamId, actorId);
    Object.assign(
      profile,
      Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined)),
    );
    await this.profileRepo.save(profile);
    return (await this.profileRepo.findOne({ where: { id, teamId }, relations: ['user'] }))!;
  }

  async findAll(teamId: string, actorId: string): Promise<PlayerProfileEntity[]> {
    await this.requireMember(actorId, teamId);
    return this.profileRepo.find({ where: { teamId }, relations: ['user'] });
  }

  async findOne(id: string, teamId: string, actorId: string): Promise<PlayerProfileEntity> {
    await this.requireMember(actorId, teamId);
    const p = await this.profileRepo.findOne({ where: { id, teamId }, relations: ['user'] });
    if (!p) throw new NotFoundException('Player profile not found');
    return p;
  }

  async findByUserId(userId: string, teamId: string): Promise<PlayerProfileEntity | null> {
    return this.profileRepo.findOneBy({ userId, teamId });
  }

  private async requireCoach(userId: string, teamId: string): Promise<void> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can manage roster');
    }
  }

  private async requireMember(userId: string, teamId: string): Promise<void> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role === null) {
      throw new ForbiddenException('Not a member of this team');
    }
  }
}
