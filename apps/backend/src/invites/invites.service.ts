import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipEntity, MembershipRole } from '../memberships/entities/membership.entity';
import type { CreateInviteDto } from './dto/create-invite.dto';
import { InviteEntity, InviteStatus } from './entities/invite.entity';

@Injectable()
export class InvitesService {
  constructor(
    @InjectRepository(InviteEntity)
    private readonly inviteRepo: Repository<InviteEntity>,
    @InjectRepository(MembershipEntity)
    private readonly membershipRepo: Repository<MembershipEntity>,
    private readonly membershipsService: MembershipsService,
  ) {}

  async create(teamId: string, dto: CreateInviteDto, userId: string): Promise<InviteEntity> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can generate invites');
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invite = this.inviteRepo.create({
      teamId,
      createdByUserId: userId,
      role: dto.role,
      code: uuidv4(),
      status: InviteStatus.PENDING,
      expiresAt,
    });
    return this.inviteRepo.save(invite);
  }

  async accept(code: string, userId: string): Promise<MembershipEntity> {
    const invite = await this.inviteRepo.findOneBy({ code });
    if (!invite) throw new NotFoundException('Invite not found');
    if (invite.status !== InviteStatus.PENDING) {
      throw new BadRequestException('Invite is no longer valid');
    }
    if (new Date() > invite.expiresAt) {
      throw new BadRequestException('Invite has expired');
    }

    const existing = await this.membershipRepo.findOneBy({
      teamId: invite.teamId,
      userId,
    });
    if (existing) throw new ConflictException('Already a member of this team');

    invite.status = InviteStatus.ACCEPTED;
    await this.inviteRepo.save(invite);

    const membership = this.membershipRepo.create({
      teamId: invite.teamId,
      userId,
      role: invite.role,
    });
    return this.membershipRepo.save(membership);
  }

  async revoke(id: string, teamId: string, userId: string): Promise<InviteEntity> {
    const role = await this.membershipsService.findRoleInTeam(userId, teamId);
    if (role !== MembershipRole.COACH) {
      throw new ForbiddenException('Only coaches can revoke invites');
    }

    const invite = await this.inviteRepo.findOneBy({ id, teamId });
    if (!invite) throw new NotFoundException('Invite not found');
    if (invite.status !== InviteStatus.PENDING) {
      throw new BadRequestException('Invite is not pending');
    }

    invite.status = InviteStatus.REVOKED;
    return this.inviteRepo.save(invite);
  }
}
