import { Body, Controller, Param, ParseUUIDPipe, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { CreateInviteDto } from './dto/create-invite.dto';
import { InvitesService } from './invites.service';

@ApiTags('invites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class InvitesController {
  constructor(private readonly invitesService: InvitesService) {}

  @Post('teams/:teamId/invites')
  @ApiCreatedResponse({ description: 'Invite generated (coach only)' })
  create(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Body() dto: CreateInviteDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.invitesService.create(teamId, dto, req.user.id);
  }

  @Post('invites/:code/accept')
  @ApiOkResponse({ description: 'Invite accepted; user added to team' })
  accept(
    @Param('code') code: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.invitesService.accept(code, req.user.id);
  }

  @Patch('teams/:teamId/invites/:id/revoke')
  @ApiOkResponse({ description: 'Invite revoked (coach only)' })
  revoke(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.invitesService.revoke(id, teamId, req.user.id);
  }
}
