import {
  Body,
  Controller,
  Get,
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
import { CreatePlayerProfileDto } from './dto/create-player-profile.dto';
import { UpdatePlayerProfileDto } from './dto/update-player-profile.dto';
import { PlayerProfilesService } from './player-profiles.service';

@ApiTags('player-profiles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/roster')
export class PlayerProfilesController {
  constructor(private readonly playerProfilesService: PlayerProfilesService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Player added to roster' })
  create(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Body() dto: CreatePlayerProfileDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.playerProfilesService.create(teamId, dto, req.user.id);
  }

  @Get()
  @ApiOkResponse({ description: 'Full roster for a team' })
  findAll(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.playerProfilesService.findAll(teamId, req.user.id);
  }

  @Get(':id')
  findOne(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.playerProfilesService.findOne(id, teamId, req.user.id);
  }

  @Patch(':id')
  update(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePlayerProfileDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.playerProfilesService.update(id, teamId, dto, req.user.id);
  }
}
