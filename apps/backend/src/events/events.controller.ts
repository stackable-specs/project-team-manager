import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { EventResponseDto } from './dto/event-response.dto';
import { ListEventsQueryDto } from './dto/list-events-query.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventsService } from './events.service';

@ApiTags('events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @ApiCreatedResponse({
    description: 'Event created; includes warnings[] if the time window overlaps another event',
    type: EventResponseDto,
  })
  async create(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Body() dto: CreateEventDto,
    @Request() req: { user: UserEntity },
  ): Promise<EventResponseDto> {
    const { event, warnings } = await this.eventsService.create(teamId, dto, req.user.id);
    return {
      id: event.id,
      teamId: event.teamId,
      seasonId: event.seasonId,
      type: event.type,
      title: event.title,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      location: event.location,
      opponent: event.opponent,
      notes: event.notes,
      recurrenceRule: event.recurrenceRule,
      parentEventId: event.parentEventId,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      version: event.version,
      warnings,
    } satisfies EventResponseDto;
  }

  @Get()
  @ApiOkResponse({ description: 'Events for a team ordered by startsAt; filterable by ?from=&to=' })
  findAll(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Query() query: ListEventsQueryDto,
  ) {
    return this.eventsService.findAll(teamId, query.from, query.to);
  }

  @Get(':id')
  findOne(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.findOne(id, teamId);
  }

  @Patch(':id')
  @ApiOkResponse({
    description: 'Event updated; includes warnings[] if the new time window overlaps another event',
    type: EventResponseDto,
  })
  async update(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
    @Request() req: { user: UserEntity },
  ): Promise<EventResponseDto> {
    const { event, warnings } = await this.eventsService.update(id, teamId, dto, req.user.id);
    return {
      id: event.id,
      teamId: event.teamId,
      seasonId: event.seasonId,
      type: event.type,
      title: event.title,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      location: event.location,
      opponent: event.opponent,
      notes: event.notes,
      recurrenceRule: event.recurrenceRule,
      parentEventId: event.parentEventId,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      version: event.version,
      warnings,
    } satisfies EventResponseDto;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.eventsService.remove(id, teamId, req.user.id);
  }
}
