import { Injectable } from '@nestjs/common';
import { NotificationType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async notify(
    userId: string,
    homeId: string | null,
    type: NotificationType,
    title: string,
    body = '',
    data: Prisma.InputJsonValue = {},
  ) {
    return this.prisma.notification.create({
      data: { userId, homeId, type, title, body, data },
    });
  }

  async notifyHomeAdmins(
    homeId: string,
    exceptUserId: string,
    type: NotificationType,
    title: string,
    body = '',
    data: Prisma.InputJsonValue = {},
  ) {
    const admins = await this.prisma.homeMember.findMany({
      where: { homeId, role: 'ADMIN', userId: { not: exceptUserId } },
      select: { userId: true },
    });
    await Promise.all(
      admins.map((a) => this.notify(a.userId, homeId, type, title, body, data)),
    );
  }

  list(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, readAt: null },
    });
    return { count };
  }

  async markRead(userId: string, id: string) {
    await this.prisma.notification.updateMany({
      where: { id, userId },
      data: { readAt: new Date() },
    });
    return { ok: true };
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { ok: true };
  }
}
