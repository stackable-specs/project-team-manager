import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { UpdateRoleDto } from './dto/update-role.dto';
import { MembershipsService } from './memberships.service';

@ApiTags('memberships')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams/:teamId/memberships')
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Get()
  @ApiOkResponse({ description: 'All members with roles for a team' })
  findAll(@Param('teamId', ParseUUIDPipe) teamId: string) {
    return this.membershipsService.findForTeam(teamId);
  }

  @Patch(':id/role')
  @ApiOkResponse({ description: 'Role updated (coach only)' })
  updateRole(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRoleDto,
    @Request() req: { user: UserEntity },
  ) {
    return this.membershipsService.updateRole(req.user.id, teamId, id, dto.role);
  }
}
