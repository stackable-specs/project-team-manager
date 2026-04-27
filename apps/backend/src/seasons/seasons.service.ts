import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipRole } from '../memberships/entities/membership.entity';
import type { CreateSeasonDto } from './dto/create-season.dto';
import { SeasonEntity } from './entities/season.entity';

@Injectable()
export class SeasonsService {
  constructor(
    @InjectRepository(SeasonEntity)
    private readonly seasonRepo: Repository<SeasonEntity>,
    private readonly membershipsService: MembershipsService,
  ) {}

  async create(teamId: string, dto: CreateSeasonDto, userId: string): Promise<SeasonEntity> {
    await this.requireCoach(userId, teamId);

    const active = await this.seasonRepo.findOneBy({ teamId, archived: false });
    if (active) {
      throw new BadRequestException('A team can only have one active season at a time');
    }

    const season = this.seasonRepo.create({ teamId, ...dto, archived: false });
    return this.seasonRepo.save(season);
  }

  async archive(seasonId: string, teamId: string, userId: string): Promise<SeasonEntity> {
    await this.requireCoach(userId, teamId);
    const season = await this.findOne(seasonId, teamId);
    if (season.archived) throw new BadRequestException('Season already archived');
    season.archived = true;
    return this.seasonRepo.save(season);
  }

  async findAll(teamId: string): Promise<SeasonEntity[]> {
    return this.seasonRepo.find({ where: { teamId }, order: { startDate: 'DESC' } });
  }

  async findOne(id: string, teamId: string): Promise<SeasonEntity> {
    const s = await this.seasonRepo.findOneBy({ id, teamId });
    if (!s) throw new NotFoundException('Season not found');
    return s;
  }

  private async requireCoach(userId: string, teamId: string): Promise<void> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can manage seasons');
    }
  }
}
