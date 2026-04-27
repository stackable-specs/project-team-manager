import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { AnnouncementsService } from './announcements.service';

@ApiTags('announcements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/announcements')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Announcement published (coach only)' })
  create(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Body() dto: CreateAnnouncementDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.announcementsService.create(teamId, dto, req.user.id);
  }

  @Get()
  @ApiOkResponse({ description: 'Announcements visible to the requesting user' })
  findFeed(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.announcementsService.findFeed(teamId, req.user.id);
  }
}
