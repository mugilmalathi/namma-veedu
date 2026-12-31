import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { requireMembership } from '../common/membership';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DishesService {
  constructor(private readonly prisma: PrismaService) {}

  /** System dishes + this home's custom dishes. */
  async list(auth: AuthUser, homeId: string) {
    await requireMembership(this.prisma, homeId, auth.id);
    return this.prisma.dish.findMany({
      where: { OR: [{ isSystem: true }, { homeId }] },
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
    });
  }

  /** Custom dish with uploaded photo (photoUrl = Supabase Storage public URL). */
  async createCustom(
    auth: AuthUser,
    homeId: string,
    dto: { name: string; photoUrl?: string | null },
  ) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    const existing = await this.prisma.dish.findFirst({
      where: { homeId, name: { equals: dto.name, mode: 'insensitive' } },
    });
    if (existing) {
      if (dto.photoUrl && !existing.photoUrl) {
        return this.prisma.dish.update({
          where: { id: existing.id },
          data: { photoUrl: dto.photoUrl },
        });
      }
      return existing;
    }
    return this.prisma.dish.create({
      data: {
        name: dto.name,
        homeId,
        createdById: auth.id,
        photoUrl: dto.photoUrl ?? null,
        ingredients: [],
        nutrition: {},
      },
    });
  }
}
