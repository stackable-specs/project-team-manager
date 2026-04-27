import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { RecordGameResultDto } from './dto/record-game-result.dto';
import { GameResultsService } from './game-results.service';

@ApiTags('game-results')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId')
export class GameResultsController {
  constructor(private readonly gameResultsService: GameResultsService) {}

  @Post('events/:eventId/result')
  @ApiOkResponse({ description: 'Game result recorded (coach only)' })
  record(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Body() dto: RecordGameResultDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.gameResultsService.record(teamId, eventId, dto, req.user.id);
  }

  @Get('seasons/:seasonId/record')
  @ApiOkResponse({ description: 'Win/loss/tie record for a season' })
  getSeasonRecord(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('seasonId', ParseUUIDPipe) seasonId: string,
  ) {
    return this.gameResultsService.getSeasonRecord(teamId, seasonId);
  }

  @Get('results')
  @ApiOkResponse({ description: 'All game results for a team' })
  findAll(@Param('teamId', ParseUUIDPipe) teamId: string) {
    return this.gameResultsService.findForTeam(teamId);
  }
}
