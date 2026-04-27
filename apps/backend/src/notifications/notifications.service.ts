import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { NotificationEntity, NotificationType } from './entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepo: Repository<NotificationEntity>,
  ) {}

  async create(
    userId: string,
    type: NotificationType,
    referenceId: string,
  ): Promise<NotificationEntity> {
    const n = this.notificationRepo.create({ userId, type, referenceId });
    return this.notificationRepo.save(n);
  }

  async findForUser(userId: string): Promise<NotificationEntity[]> {
    return this.notificationRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async markRead(id: string, userId: string): Promise<NotificationEntity> {
    const n = await this.notificationRepo.findOneBy({ id, userId });
    if (!n) throw new NotFoundException('Notification not found');
    n.read = true;
    return this.notificationRepo.save(n);
  }
}
