import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GroceryStatus } from '@prisma/client';
import type { AuthUser } from '../auth/auth.types';
import { requireMembership } from '../common/membership';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

export type GroceryReply = 'VAANGITTU_VAREN' | 'VEETLAYE_IRUKKU' | 'LATE_AAGUM';

/**
 * Locked product rules:
 * - Only Admin adds items, choosing the assigned buyer.
 * - Only the assigned member sees the item and can react; Admin sees all.
 * - No tick radio. Reply drives the state machine:
 *   Vaangittu varen -> ACCEPTED -> "Vaangiten" -> BOUGHT
 *   Veetlaye irukku -> ALREADY_HOME (Done, Undo possible)
 *   Late aagum, neeye vaangu -> REASSIGNED to Admin -> Admin "Vaangiten" -> BOUGHT
 */
@Injectable()
export class GroceryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(auth: AuthUser, homeId: string) {
    const me = await requireMembership(this.prisma, homeId, auth.id);
    const items = await this.prisma.groceryItem.findMany({
      where:
        me.role === 'ADMIN'
          ? { homeId }
          : { homeId, assigneeId: auth.id },
      include: {
        assignee: { select: { id: true, name: true, avatarKey: true, profilePhotoUrl: true } },
        addedBy: { select: { id: true, name: true } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'asc' }],
    });
    return items.map((i) => ({ ...i, isMine: i.assigneeId === auth.id }));
  }

  async add(
    auth: AuthUser,
    homeId: string,
    dto: { name: string; quantity?: string; assigneeId: string; photoUrl?: string | null },
  ) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    const assignee = await this.prisma.homeMember.findUnique({
      where: { homeId_userId: { homeId, userId: dto.assigneeId } },
    });
    if (!assignee) throw new BadRequestException('Assignee is not a member of this home');
    const item = await this.prisma.groceryItem.create({
      data: {
        homeId,
        name: dto.name,
        quantity: dto.quantity ?? '',
        photoUrl: dto.photoUrl ?? null,
        addedById: auth.id,
        assigneeId: dto.assigneeId,
      },
      include: { assignee: { select: { id: true, name: true } } },
    });
    if (dto.assigneeId !== auth.id) {
      await this.notifications.notify(
        dto.assigneeId,
        homeId,
        'GROCERY_ASSIGNED',
        `Vangittu Vaa: ${item.name}`,
        item.quantity ? `${item.quantity} — varum bodhu vaangittu vaa` : 'Varum bodhu vaangittu vaa',
        { tab: 'list', groceryItemId: item.id },
      );
    }
    return item;
  }

  private async getItem(homeId: string, itemId: string) {
    const item = await this.prisma.groceryItem.findFirst({
      where: { id: itemId, homeId },
    });
    if (!item) throw new NotFoundException('Item not found');
    return item;
  }

  async reply(auth: AuthUser, homeId: string, itemId: string, reply: GroceryReply) {
    await requireMembership(this.prisma, homeId, auth.id);
    const item = await this.getItem(homeId, itemId);
    if (item.assigneeId !== auth.id) {
      throw new ForbiddenException('Only the assigned member can reply to this item');
    }
    if (item.status !== GroceryStatus.PENDING) {
      throw new BadRequestException('This item already has a reply');
    }
    const me = await this.prisma.user.findUnique({ where: { id: auth.id } });
    const name = me?.name || 'Member';

    if (reply === 'VAANGITTU_VAREN') {
      const updated = await this.prisma.groceryItem.update({
        where: { id: itemId },
        data: { status: GroceryStatus.ACCEPTED },
      });
      await this.notifications.notify(item.addedById, homeId, 'GROCERY_REPLY',
        `${name}: Vaangittu varen`, item.name, { tab: 'list', groceryItemId: item.id });
      return updated;
    }
    if (reply === 'VEETLAYE_IRUKKU') {
      const updated = await this.prisma.groceryItem.update({
        where: { id: itemId },
        data: { status: GroceryStatus.ALREADY_HOME, resolvedAt: new Date() },
      });
      await this.notifications.notify(item.addedById, homeId, 'GROCERY_REPLY',
        `${name}: Veetlaye irukku`, item.name, { tab: 'list', groceryItemId: item.id });
      return updated;
    }
    // LATE_AAGUM: reassign to the Admin who added it; Admin presses Vaangiten.
    const updated = await this.prisma.groceryItem.update({
      where: { id: itemId },
      data: { status: GroceryStatus.REASSIGNED, assigneeId: item.addedById },
    });
    await this.notifications.notify(item.addedById, homeId, 'GROCERY_REPLY',
      `${name}: Late aagum, neeye vaangu`, item.name, { tab: 'list', groceryItemId: item.id });
    return updated;
  }

  /** "Vaangiten" — pressed by whoever currently owns buying the item. */
  async markBought(auth: AuthUser, homeId: string, itemId: string) {
    await requireMembership(this.prisma, homeId, auth.id);
    const item = await this.getItem(homeId, itemId);
    if (item.assigneeId !== auth.id) {
      throw new ForbiddenException('Only the assigned buyer can mark this bought');
    }
    if (item.status !== GroceryStatus.ACCEPTED && item.status !== GroceryStatus.REASSIGNED) {
      throw new BadRequestException('Reply first, then press Vaangiten');
    }
    const updated = await this.prisma.groceryItem.update({
      where: { id: itemId },
      data: { status: GroceryStatus.BOUGHT, resolvedAt: new Date() },
    });
    if (item.addedById !== auth.id) {
      const me = await this.prisma.user.findUnique({ where: { id: auth.id } });
      await this.notifications.notify(item.addedById, homeId, 'GROCERY_BOUGHT',
        `${me?.name || 'Member'} vaangittaanga`, item.name,
        { tab: 'list', groceryItemId: item.id });
    }
    return updated;
  }

  /** Undo a Veetlaye irukku / bought resolution back to pending for the assignee. */
  async undo(auth: AuthUser, homeId: string, itemId: string) {
    await requireMembership(this.prisma, homeId, auth.id);
    const item = await this.getItem(homeId, itemId);
    if (item.assigneeId !== auth.id && item.addedById !== auth.id) {
      throw new ForbiddenException('Not your item');
    }
    return this.prisma.groceryItem.update({
      where: { id: itemId },
      data: { status: GroceryStatus.PENDING, resolvedAt: null },
    });
  }

  async remove(auth: AuthUser, homeId: string, itemId: string) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    await this.getItem(homeId, itemId);
    await this.prisma.groceryItem.delete({ where: { id: itemId } });
    return { ok: true };
  }
}
