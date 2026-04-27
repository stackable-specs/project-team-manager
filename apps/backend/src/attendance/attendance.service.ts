import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { EventsService } from '../events/events.service';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipRole } from '../memberships/entities/membership.entity';
import type { RecordAttendanceDto } from './dto/record-attendance.dto';
import { AttendanceRecordEntity } from './entities/attendance-record.entity';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(AttendanceRecordEntity)
    private readonly attendanceRepo: Repository<AttendanceRecordEntity>,
    private readonly eventsService: EventsService,
    private readonly membershipsService: MembershipsService,
  ) {}

  async record(
    teamId: string,
    eventId: string,
    dto: RecordAttendanceDto,
    userId: string,
  ): Promise<AttendanceRecordEntity> {
    await this.requireCoach(userId, teamId);
    const event = await this.eventsService.findOne(eventId, teamId);

    if (new Date(event.startsAt) > new Date()) {
      throw new BadRequestException('Cannot record attendance for future events');
    }

    const existing = await this.attendanceRepo.findOneBy({
      eventId,
      playerProfileId: dto.playerProfileId,
    });

    if (existing) {
      existing.present = dto.present;
      existing.recordedByUserId = userId;
      return this.attendanceRepo.save(existing);
    }

    const record = this.attendanceRepo.create({
      eventId,
      playerProfileId: dto.playerProfileId,
      present: dto.present,
      recordedByUserId: userId,
    });
    return this.attendanceRepo.save(record);
  }

  async findForEvent(teamId: string, eventId: string): Promise<AttendanceRecordEntity[]> {
    await this.eventsService.findOne(eventId, teamId);
    return this.attendanceRepo.find({
      where: { eventId },
      relations: ['playerProfile'],
    });
  }

  private async requireCoach(userId: string, teamId: string): Promise<void> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can record attendance');
    }
  }
}
