import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { UpsertRsvpDto } from './dto/upsert-rsvp.dto';
import { RsvpService } from './rsvp.service';

@ApiTags('rsvp')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/events/:eventId/rsvp')
export class RsvpController {
  constructor(private readonly rsvpService: RsvpService) {}

  @Post()
  @ApiOkResponse({ description: 'RSVP submitted or updated' })
  upsert(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Body() dto: UpsertRsvpDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.rsvpService.upsert(teamId, eventId, dto, req.user.id);
  }

  @Get()
  @ApiOkResponse({ description: 'All RSVPs for an event with non-respondent list' })
  findAll(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.rsvpService.findForEvent(teamId, eventId, req.user.id);
  }
}
