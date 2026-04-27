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
import { CreateSeasonDto } from './dto/create-season.dto';
import { SeasonsService } from './seasons.service';

@ApiTags('seasons')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/seasons')
export class SeasonsController {
  constructor(private readonly seasonsService: SeasonsService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Season created as active' })
  create(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Body() dto: CreateSeasonDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.seasonsService.create(teamId, dto, req.user.id);
  }

  @Get()
  @ApiOkResponse({ description: 'All seasons for a team' })
  findAll(@Param('teamId', ParseUUIDPipe) teamId: string) {
    return this.seasonsService.findAll(teamId);
  }

  @Get(':id')
  findOne(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.seasonsService.findOne(id, teamId);
  }

  @Patch(':id/archive')
  @ApiOkResponse({ description: 'Season archived (coach only)' })
  archive(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.seasonsService.archive(id, teamId, req.user.id);
  }
}
