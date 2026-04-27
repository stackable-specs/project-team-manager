import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, type Repository } from 'typeorm';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipRole } from '../memberships/entities/membership.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';
import type { CreateAnnouncementDto } from './dto/create-announcement.dto';
import {
  AnnouncementAudience,
  AnnouncementEntity,
} from './entities/announcement.entity';

@Injectable()
export class AnnouncementsService {
  constructor(
    @InjectRepository(AnnouncementEntity)
    private readonly announcementRepo: Repository<AnnouncementEntity>,
    private readonly membershipsService: MembershipsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(
    teamId: string,
    dto: CreateAnnouncementDto,
    userId: string,
  ): Promise<AnnouncementEntity> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can send announcements');
    }

    const announcement = this.announcementRepo.create({
      teamId,
      authorUserId: userId,
      ...dto,
    });
    const saved = await this.announcementRepo.save(announcement);

    await this.fanOutNotifications(teamId, saved.id, dto.audience);

    return saved;
  }

  async findFeed(teamId: string, userId: string): Promise<AnnouncementEntity[]> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    const audiences: AnnouncementAudience[] = [AnnouncementAudience.ALL];

    if (role === MembershipRole.PLAYER) audiences.push(AnnouncementAudience.PLAYERS);
    if (role === MembershipRole.PARENT) audiences.push(AnnouncementAudience.PARENTS);
    if (role === MembershipRole.COACH) {
      audiences.push(AnnouncementAudience.PLAYERS, AnnouncementAudience.PARENTS);
    }

    return this.announcementRepo.find({
      where: { teamId, audience: In(audiences) },
      order: { publishedAt: 'DESC' },
    });
  }

  private async fanOutNotifications(
    teamId: string,
    announcementId: string,
    audience: AnnouncementAudience,
  ): Promise<void> {
    const members = await this.membershipsService.findForTeam(teamId);
    const targets = members.filter((m) => {
      if (audience === AnnouncementAudience.ALL) return true;
      if (audience === AnnouncementAudience.PLAYERS) return m.role === MembershipRole.PLAYER;
      if (audience === AnnouncementAudience.PARENTS) return m.role === MembershipRole.PARENT;
      return false;
    });

    await Promise.all(
      targets.map((m) =>
        this.notificationsService.create(
          m.userId,
          NotificationType.ANNOUNCEMENT,
          announcementId,
        ),
      ),
    );
  }
}
