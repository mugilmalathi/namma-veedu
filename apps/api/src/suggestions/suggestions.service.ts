import { Injectable, NotFoundException } from '@nestjs/common';
import { SuggestionStatus } from '@prisma/client';
import type { AuthUser } from '../auth/auth.types';
import { requireMembership } from '../common/membership';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

/** Suggestions are Member-only to create; Admin accepts / later / declines. */
@Injectable()
export class SuggestionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(auth: AuthUser, homeId: string) {
    const me = await requireMembership(this.prisma, homeId, auth.id);
    return this.prisma.suggestion.findMany({
      where: me.role === 'ADMIN' ? { homeId } : { homeId, authorId: auth.id },
      include: { author: { select: { id: true, name: true, avatarKey: true, profilePhotoUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    auth: AuthUser,
    homeId: string,
    dto: { dishName: string; note?: string; forDate?: string },
  ) {
    await requireMembership(this.prisma, homeId, auth.id, ['MEMBER']);
    const suggestion = await this.prisma.suggestion.create({
      data: {
        homeId,
        authorId: auth.id,
        dishName: dto.dishName,
        note: dto.note,
        forDate: dto.forDate ? new Date(`${dto.forDate}T00:00:00.000Z`) : null,
      },
    });
    const me = await this.prisma.user.findUnique({ where: { id: auth.id } });
    await this.notifications.notifyHomeAdmins(
      homeId,
      auth.id,
      'SUGGESTION_RECEIVED',
      `${me?.name || 'Member'} suggested ${dto.dishName}`,
      dto.note ?? '',
      { tab: 'suggestions', suggestionId: suggestion.id },
    );
    return suggestion;
  }

  async decide(
    auth: AuthUser,
    homeId: string,
    suggestionId: string,
    status: SuggestionStatus,
  ) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    const existing = await this.prisma.suggestion.findFirst({
      where: { id: suggestionId, homeId },
    });
    if (!existing) throw new NotFoundException('Suggestion not found');
    const updated = await this.prisma.suggestion.update({
      where: { id: suggestionId },
      data: { status },
    });
    const label =
      status === 'ACCEPTED' ? 'Sounds good! Accepted' :
      status === 'LATER' ? 'Maybe later' : 'Not this time';
    await this.notifications.notify(
      existing.authorId,
      homeId,
      'SUGGESTION_DECIDED',
      `${label}: ${existing.dishName}`,
      '',
      { tab: 'suggestions', suggestionId },
    );
    return updated;
  }
}
