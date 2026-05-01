import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { EventsService } from '../events/events.service';
import { GuardianLinksService } from '../guardian-links/guardian-links.service';
import { MembershipsService } from '../memberships/memberships.service';
import { PlayerProfilesService } from '../player-profiles/player-profiles.service';
import type { UpsertRsvpDto } from './dto/upsert-rsvp.dto';
import { RsvpEntity } from './entities/rsvp.entity';

@Injectable()
export class RsvpService {
  constructor(
    @InjectRepository(RsvpEntity)
    private readonly rsvpRepo: Repository<RsvpEntity>,
    private readonly eventsService: EventsService,
    private readonly membershipsService: MembershipsService,
    private readonly playerProfilesService: PlayerProfilesService,
    private readonly guardianLinksService: GuardianLinksService,
  ) {}

  async upsert(teamId: string, eventId: string, dto: UpsertRsvpDto, userId: string): Promise<RsvpEntity> {
    await this.eventsService.findOne(eventId, teamId);
    await this.assertCanRespondFor(userId, teamId, dto.playerProfileId);

    const existing = await this.rsvpRepo.findOneBy({
      eventId,
      playerProfileId: dto.playerProfileId,
    });

    if (existing) {
      existing.status = dto.status;
      existing.respondedByUserId = userId;
      return this.rsvpRepo.save(existing);
    }

    const rsvp = this.rsvpRepo.create({
      eventId,
      playerProfileId: dto.playerProfileId,
      respondedByUserId: userId,
      status: dto.status,
    });
    return this.rsvpRepo.save(rsvp);
  }

  async findForEvent(teamId: string, eventId: string, userId: string): Promise<{
    responded: RsvpEntity[];
    notResponded: string[];
  }> {
    await this.eventsService.findOne(eventId, teamId);
    const allProfiles = await this.playerProfilesService.findAll(teamId, userId);
    const rsvps = await this.rsvpRepo.find({
      where: { eventId },
      relations: ['playerProfile'],
    });

    const respondedIds = new Set(rsvps.map((r) => r.playerProfileId));
    const notResponded = allProfiles
      .filter((p) => !respondedIds.has(p.id))
      .map((p) => p.id);

    return { responded: rsvps, notResponded };
  }

  private async assertCanRespondFor(
    userId: string,
    teamId: string,
    playerProfileId: string,
  ): Promise<void> {
    const profile = await this.playerProfilesService.findByUserId(userId, teamId);

    if (profile?.id === playerProfileId) return;

    const links = await this.guardianLinksService.findLinkedPlayers(userId, teamId);
    const canActAsGuardian = links.some((l) => l.playerProfileId === playerProfileId);
    if (canActAsGuardian) return;

    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role === 'coach') return;

    throw new ForbiddenException('Cannot submit RSVP for this player');
  }
}
