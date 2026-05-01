import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { CreateGuardianLinkDto } from './dto/create-guardian-link.dto';
import { GuardianLinksService } from './guardian-links.service';

@ApiTags('guardian-links')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/guardian-links')
export class GuardianLinksController {
  constructor(private readonly guardianLinksService: GuardianLinksService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Guardian linked to player (coach only)' })
  create(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Body() dto: CreateGuardianLinkDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.guardianLinksService.create(teamId, dto, req.user.id);
  }

  @Get('my-players')
  findMyPlayers(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.guardianLinksService.findLinkedPlayers(req.user.id, teamId);
  }
}
