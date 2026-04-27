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
import { SeasonsService } from '../seasons/seasons.service';
import type { CreateEventDto } from './dto/create-event.dto';
import type { UpdateEventDto } from './dto/update-event.dto';
import { EventEntity } from './entities/event.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventRepo: Repository<EventEntity>,
    private readonly membershipsService: MembershipsService,
    private readonly seasonsService: SeasonsService,
  ) {}

  async create(teamId: string, dto: CreateEventDto, userId: string): Promise<EventEntity[]> {
    await this.requireCoach(userId, teamId);
    const season = await this.seasonsService.findOne(dto.seasonId, teamId);
    if (season.archived) throw new BadRequestException('Cannot add events to archived seasons');

    if (dto.recurrenceRule) {
      return this.createRecurring(teamId, dto);
    }

    const event = this.eventRepo.create({ teamId, ...dto });
    return [await this.eventRepo.save(event)];
  }

  private async createRecurring(teamId: string, dto: CreateEventDto): Promise<EventEntity[]> {
    const instances = this.expandRrule(dto.startsAt, dto.recurrenceRule ?? '', dto.endsAt);
    const events: EventEntity[] = [];
    let parentId: string | undefined;

    for (const [i, startDate] of instances.entries()) {
      const entity = this.eventRepo.create({
        teamId,
        seasonId: dto.seasonId,
        type: dto.type,
        title: dto.title,
        startsAt: new Date(startDate),
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
        location: dto.location,
        opponent: dto.opponent,
        notes: dto.notes,
        recurrenceRule: i === 0 ? dto.recurrenceRule : undefined,
        parentEventId: i === 0 ? undefined : parentId,
      });
      const saved = await this.eventRepo.save(entity);
      if (i === 0) parentId = saved.id;
      events.push(saved);
    }
    return events;
  }

  private expandRrule(startIso: string, rrule: string, _endIso?: string): string[] {
    const start = new Date(startIso);
    const dates: string[] = [start.toISOString()];

    const freqMatch = rrule.match(/FREQ=(\w+)/);
    const countMatch = rrule.match(/COUNT=(\d+)/);
    const untilMatch = rrule.match(/UNTIL=([^;]+)/);

    if (!freqMatch) return dates;

    const freq = freqMatch[1];
    const count = countMatch ? parseInt(countMatch[1]!, 10) : 4;
    const until = untilMatch ? new Date(untilMatch[1]!) : null;

    const current = new Date(start);
    let added = 1;
    while (added < count) {
      if (freq === 'WEEKLY') current.setDate(current.getDate() + 7);
      else if (freq === 'DAILY') current.setDate(current.getDate() + 1);
      else if (freq === 'MONTHLY') current.setMonth(current.getMonth() + 1);
      else break;

      if (until && current > until) break;
      dates.push(current.toISOString());
      added++;
    }
    return dates;
  }

  async update(
    id: string,
    teamId: string,
    dto: UpdateEventDto,
    userId: string,
  ): Promise<EventEntity> {
    await this.requireCoach(userId, teamId);
    const event = await this.findOne(id, teamId);
    Object.assign(event, dto);
    return this.eventRepo.save(event);
  }

  async remove(id: string, teamId: string, userId: string): Promise<void> {
    await this.requireCoach(userId, teamId);
    const event = await this.findOne(id, teamId);
    await this.eventRepo.remove(event);
  }

  async findAll(teamId: string): Promise<EventEntity[]> {
    return this.eventRepo.find({
      where: { teamId },
      order: { startsAt: 'ASC' },
    });
  }

  async findOne(id: string, teamId: string): Promise<EventEntity> {
    const event = await this.eventRepo.findOneBy({ id, teamId });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  private async requireCoach(userId: string, teamId: string): Promise<void> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can manage events');
    }
  }
}
