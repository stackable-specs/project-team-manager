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
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventsService } from './events.service';

@ApiTags('events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Event(s) created; returns array (recurring returns multiple)' })
  create(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Body() dto: CreateEventDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.eventsService.create(teamId, dto, req.user.id);
  }

  @Get()
  @ApiOkResponse({ description: 'All events for a team ordered by start date' })
  findAll(@Param('teamId', ParseUUIDPipe) teamId: string) {
    return this.eventsService.findAll(teamId);
  }

  @Get(':id')
  findOne(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.eventsService.findOne(id, teamId);
  }

  @Patch(':id')
  update(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.eventsService.update(id, teamId, dto, req.user.id);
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
