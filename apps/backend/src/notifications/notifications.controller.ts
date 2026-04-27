import { Controller, Get, Param, ParseUUIDPipe, Patch, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { UserEntity } from '../users/entities/user.entity';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOkResponse({ description: 'All notifications for the authenticated user' })
  findAll(@Request() req: { user: UserEntity }) {
    return this.notificationsService.findForUser(req.user.id);
  }

  @Patch(':id/read')
  @ApiOkResponse({ description: 'Notification marked as read' })
  markRead(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: { user: UserEntity },
  ) {
    return this.notificationsService.markRead(id, req.user.id);
  }
}
