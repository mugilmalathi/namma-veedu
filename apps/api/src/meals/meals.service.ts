import { BadRequestException, Injectable } from '@nestjs/common';
import { MealSlot } from '@prisma/client';
import type { AuthUser } from '../auth/auth.types';
import { requireMembership } from '../common/membership';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

function toDateOnly(iso: string): Date {
  const d = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new BadRequestException('Invalid date, use YYYY-MM-DD');
  return d;
}

@Injectable()
export class MealsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Meals for a date range (inclusive), e.g. one week for the Meals tab. */
  async list(auth: AuthUser, homeId: string, from: string, to: string) {
    await requireMembership(this.prisma, homeId, auth.id);
    return this.prisma.meal.findMany({
      where: { homeId, date: { gte: toDateOnly(from), lte: toDateOnly(to) } },
      include: { dish: true },
      orderBy: [{ date: 'asc' }],
    });
  }

  /** Admin only: set/replace one slot. Accepts dishId or a custom dish name+photo. */
  async setMeal(
    auth: AuthUser,
    homeId: string,
    dto: {
      date: string;
      slot: MealSlot;
      dishId?: string;
      customDishName?: string;
      customDishPhotoUrl?: string | null;
      note?: string;
    },
  ) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    let dishId = dto.dishId;
    if (!dishId) {
      if (!dto.customDishName) {
        throw new BadRequestException('Provide dishId or customDishName');
      }
      let dish = await this.prisma.dish.findFirst({
        where: {
          OR: [{ isSystem: true }, { homeId }],
          name: { equals: dto.customDishName, mode: 'insensitive' },
        },
      });
      if (!dish) {
        dish = await this.prisma.dish.create({
          data: {
            name: dto.customDishName,
            homeId,
            createdById: auth.id,
            photoUrl: dto.customDishPhotoUrl ?? null,
          },
        });
      } else if (dto.customDishPhotoUrl && !dish.photoUrl) {
        dish = await this.prisma.dish.update({
          where: { id: dish.id },
          data: { photoUrl: dto.customDishPhotoUrl },
        });
      }
      dishId = dish.id;
    }
    const date = toDateOnly(dto.date);
    const meal = await this.prisma.meal.upsert({
      where: { homeId_date_slot: { homeId, date, slot: dto.slot } },
      update: { dishId, note: dto.note },
      create: { homeId, date, slot: dto.slot, dishId, note: dto.note },
      include: { dish: true },
    });
    const members = await this.prisma.homeMember.findMany({
      where: { homeId, userId: { not: auth.id } },
      select: { userId: true },
    });
    await Promise.all(
      members.map((m) =>
        this.notifications.notify(
          m.userId,
          homeId,
          'MEAL_UPDATED',
          `${dto.slot[0]}${dto.slot.slice(1).toLowerCase()} updated: ${meal.dish.name}`,
          '',
          { tab: 'today' },
        ),
      ),
    );
    return meal;
  }

  async clearMeal(auth: AuthUser, homeId: string, date: string, slot: MealSlot) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    await this.prisma.meal.deleteMany({
      where: { homeId, date: toDateOnly(date), slot },
    });
    return { ok: true };
  }

  /** Admin only: copy all four slots from one day to another (Copy yesterday). */
  async copyDay(auth: AuthUser, homeId: string, from: string, to: string) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    const source = await this.prisma.meal.findMany({
      where: { homeId, date: toDateOnly(from) },
    });
    const target = toDateOnly(to);
    await this.prisma.$transaction(
      source.map((m) =>
        this.prisma.meal.upsert({
          where: { homeId_date_slot: { homeId, date: target, slot: m.slot } },
          update: { dishId: m.dishId, note: m.note },
          create: { homeId, date: target, slot: m.slot, dishId: m.dishId, note: m.note },
        }),
      ),
    );
    return { copied: source.length };
  }
}
