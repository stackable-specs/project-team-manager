import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { EventsService } from '../events/events.service';
import { EventType } from '../events/entities/event.entity';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipRole } from '../memberships/entities/membership.entity';
import type { RecordGameResultDto } from './dto/record-game-result.dto';
import { GameOutcome, GameResultEntity } from './entities/game-result.entity';

@Injectable()
export class GameResultsService {
  constructor(
    @InjectRepository(GameResultEntity)
    private readonly resultRepo: Repository<GameResultEntity>,
    private readonly eventsService: EventsService,
    private readonly membershipsService: MembershipsService,
  ) {}

  async record(
    teamId: string,
    eventId: string,
    dto: RecordGameResultDto,
    userId: string,
  ): Promise<GameResultEntity> {
    await this.requireCoach(userId, teamId);
    const event = await this.eventsService.findOne(eventId, teamId);

    if (event.type !== EventType.GAME) {
      throw new BadRequestException('Scores can only be recorded for game events');
    }

    const outcome = this.deriveOutcome(dto.homeScore, dto.opponentScore);
    const existing = await this.resultRepo.findOneBy({ eventId });

    if (existing) {
      existing.homeScore = dto.homeScore;
      existing.opponentScore = dto.opponentScore;
      existing.outcome = outcome;
      existing.notes = dto.notes ?? existing.notes;
      return this.resultRepo.save(existing);
    }

    const result = this.resultRepo.create({ eventId, outcome, ...dto });
    return this.resultRepo.save(result);
  }

  async getSeasonRecord(teamId: string, seasonId: string): Promise<{
    wins: number;
    losses: number;
    ties: number;
  }> {
    const results = await this.resultRepo
      .createQueryBuilder('gr')
      .innerJoin('gr.event', 'event')
      .where('event.teamId = :teamId AND event.seasonId = :seasonId', { teamId, seasonId })
      .getMany();

    return {
      wins: results.filter((r) => r.outcome === GameOutcome.WIN).length,
      losses: results.filter((r) => r.outcome === GameOutcome.LOSS).length,
      ties: results.filter((r) => r.outcome === GameOutcome.TIE).length,
    };
  }

  async findForTeam(teamId: string): Promise<GameResultEntity[]> {
    return this.resultRepo
      .createQueryBuilder('gr')
      .innerJoin('gr.event', 'event')
      .where('event.teamId = :teamId', { teamId })
      .leftJoinAndSelect('gr.event', 'e')
      .orderBy('e.startsAt', 'DESC')
      .getMany();
  }

  private deriveOutcome(homeScore: number, opponentScore: number): GameOutcome {
    if (homeScore > opponentScore) return GameOutcome.WIN;
    if (homeScore < opponentScore) return GameOutcome.LOSS;
    return GameOutcome.TIE;
  }

  private async requireCoach(userId: string, teamId: string): Promise<void> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can record game results');
    }
  }
}
