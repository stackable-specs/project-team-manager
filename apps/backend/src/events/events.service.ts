import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type Repository } from 'typeorm';
import { MembershipRole } from '../memberships/entities/membership.entity';
import { MembershipsService } from '../memberships/memberships.service';
import { NotificationType } from '../notifications/entities/notification.entity';
import { NotificationsService } from '../notifications/notifications.service';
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
    private readonly notificationsService: NotificationsService,
    private readonly seasonsService: SeasonsService,
  ) {}

  async create(
    teamId: string,
    dto: CreateEventDto,
    userId: string,
  ): Promise<{ event: EventEntity; warnings: string[] }> {
    await this.requireCoach(userId, teamId);
    const season = await this.seasonsService.findOne(dto.seasonId, teamId);
    if (season.archived) throw new BadRequestException('Cannot add events to archived seasons');

    // TODO(BDR-006): recurring event expansion belongs here

    const event = this.eventRepo.create({ teamId, ...dto });
    const saved = await this.eventRepo.save(event);

    const warnings = await this.checkOverlap(
      teamId,
      new Date(dto.startsAt),
      dto.endsAt ? new Date(dto.endsAt) : null,
      saved.id,
    );

    await this.fanOutScheduleChange(teamId, saved.id);
    return { event: saved, warnings };
  }

  async update(
    id: string,
    teamId: string,
    dto: UpdateEventDto,
    userId: string,
  ): Promise<{ event: EventEntity; warnings: string[] }> {
    await this.requireCoach(userId, teamId);
    const event = await this.findOne(id, teamId);
    const { version, ...fields } = dto;

    // TypeORM save() does not check @VersionColumn on its own; perform the check explicitly.
    if (event.version !== version) {
      throw new ConflictException(
        'Event was modified by another user — please reload and try again',
      );
    }

    Object.assign(event, fields);

    try {
      await this.eventRepo.save(event);
    } catch (err) {
      throw err;
    }

    // Re-fetch after save: TypeORM @VersionColumn save returns a partial entity;
    // the fresh entity has proper Date objects for overlap checking and the full response.
    const fresh = await this.findOne(id, teamId);
    const warnings = await this.checkOverlap(teamId, fresh.startsAt, fresh.endsAt, id);
    await this.fanOutScheduleChange(teamId, id);
    return { event: fresh, warnings };
  }

  async remove(id: string, teamId: string, userId: string): Promise<void> {
    await this.requireCoach(userId, teamId);
    const event = await this.findOne(id, teamId);
    await this.eventRepo.remove(event);
    await this.fanOutScheduleChange(teamId, id);
  }

  async findAll(teamId: string, from?: string, to?: string): Promise<EventEntity[]> {
    const qb = this.eventRepo
      .createQueryBuilder('e')
      .where('e.teamId = :teamId', { teamId })
      .orderBy('e.startsAt', 'ASC');

    if (from) qb.andWhere('e.startsAt >= :from', { from });
    if (to) qb.andWhere('e.startsAt <= :to', { to });

    return qb.getMany();
  }

  async findOne(id: string, teamId: string): Promise<EventEntity> {
    const event = await this.eventRepo.findOneBy({ id, teamId });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  private async checkOverlap(
    teamId: string,
    startsAt: Date,
    endsAt: Date | null,
    excludeId?: string,
  ): Promise<string[]> {
    const effectiveEnd = endsAt ?? new Date(startsAt.getTime() + 60 * 60 * 1000);

    const qb = this.eventRepo
      .createQueryBuilder('e')
      .where('e.teamId = :teamId', { teamId })
      .andWhere('e.startsAt < :effectiveEnd', { effectiveEnd })
      .andWhere('(e.endsAt IS NULL OR e.endsAt > :startsAt)', { startsAt });

    if (excludeId) qb.andWhere('e.id != :excludeId', { excludeId });

    const conflicts = await qb.getMany();
    return conflicts.map((c) => {
      const d = c.startsAt.toLocaleDateString('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `Schedule conflict: overlaps with "${c.title}" on ${d}`;
    });
  }

  private async fanOutScheduleChange(teamId: string, eventId: string): Promise<void> {
    const members = await this.membershipsService.findForTeam(teamId);
    await Promise.all(
      members.map((m) =>
        this.notificationsService.create(m.userId, NotificationType.SCHEDULE_CHANGE, eventId),
      ),
    );
  }

  private async requireCoach(userId: string, teamId: string): Promise<void> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can manage events');
    }
  }
}
