import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Dish, MealSlot, Prisma } from '@prisma/client';
import type { AuthUser } from '../auth/auth.types';
import { requireMembership } from '../common/membership';
import { PrismaService } from '../prisma/prisma.service';
import { dishDetailsForName, normalizeDishName, type DishDetails } from './dish-details';
import { PREDEFINED_DISHES } from './predefined-dishes';

export interface UpdateDishInput {
  name?: string;
  photoUrl?: string | null;
  ingredients?: string[];
  nutrition?: {
    kcal?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    serving?: string;
  } | null;
  slot?: MealSlot | null;
}

@Injectable()
export class DishesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Auto-seed the predefined quick-pick library (5 per slot) if missing. */
  private async ensurePredefined() {
    const count = await this.prisma.dish.count({
      where: { isSystem: true, slug: { in: PREDEFINED_DISHES.map((x) => x.slug) } },
    });
    if (count >= PREDEFINED_DISHES.length) return;
    for (const dish of PREDEFINED_DISHES) {
      await this.prisma.dish.upsert({
        where: { slug: dish.slug },
        update: { name: dish.name, slot: dish.slot, ingredients: dish.ingredients, nutrition: dish.nutrition, isSystem: true },
        create: { ...dish, isSystem: true },
      });
    }
  }

  /** Details for a dish name: exact predefined match wins, else heuristic. */
  private detailsFor(name: string): DishDetails {
    const normalized = normalizeDishName(name);
    const predefined = PREDEFINED_DISHES.find(
      (dish) =>
        normalizeDishName(dish.name) === normalized ||
        normalizeDishName(dish.slug) === normalized,
    );
    if (predefined) {
      return {
        ingredients: [...predefined.ingredients],
        nutrition: { ...predefined.nutrition },
      };
    }
    return dishDetailsForName(name);
  }

  /** Patch filling whichever of ingredients / nutrition is missing or
   *  incomplete, without overwriting values already present. {} if complete. */
  private missingDetailsPatch(dish: Dish): Prisma.DishUpdateInput {
    const details = this.detailsFor(dish.name);
    const patch: Prisma.DishUpdateInput = {};
    const ingredients = Array.isArray(dish.ingredients) ? dish.ingredients : [];
    if (ingredients.length === 0) patch.ingredients = details.ingredients;
    const nutrition =
      dish.nutrition && typeof dish.nutrition === 'object' && !Array.isArray(dish.nutrition)
        ? (dish.nutrition as Record<string, unknown>)
        : {};
    const incomplete = (['kcal', 'protein', 'carbs', 'fat', 'serving'] as const).some(
      (key) => nutrition[key] === undefined || nutrition[key] === null || nutrition[key] === '',
    );
    if (incomplete) {
      patch.nutrition = { ...details.nutrition, ...nutrition } as Prisma.InputJsonValue;
    }
    return patch;
  }

  /** Persist heuristic details onto a home dish that has none (best-effort:
   *  on failure the filled values are still returned for this response). */
  private async backfillDetails(dish: Dish): Promise<Dish> {
    const patch = this.missingDetailsPatch(dish);
    if (Object.keys(patch).length === 0) return dish;
    try {
      return await this.prisma.dish.update({ where: { id: dish.id }, data: patch });
    } catch {
      return { ...dish, ...patch } as Dish;
    }
  }

  /** System dishes + this home's custom dishes. A home override copy
   *  (baseSlug set) hides the system original it replaces, for this home
   *  only. Home dishes missing details are backfilled so members see them. */
  async list(auth: AuthUser, homeId: string) {
    await requireMembership(this.prisma, homeId, auth.id);
    await this.ensurePredefined().catch(() => undefined);
    const dishes = await this.prisma.dish.findMany({
      where: { OR: [{ isSystem: true }, { homeId }] },
      orderBy: [{ isSystem: 'desc' }, { slot: 'asc' }, { name: 'asc' }],
    });
    const overriddenSlugs = new Set(
      dishes
        .filter((dish) => dish.homeId === homeId && dish.baseSlug)
        .map((dish) => dish.baseSlug as string),
    );
    const visible = dishes.filter(
      (dish) => !(dish.isSystem && dish.slug && overriddenSlugs.has(dish.slug)),
    );
    return Promise.all(
      visible.map((dish) =>
        dish.homeId === homeId && !dish.isSystem ? this.backfillDetails(dish) : dish,
      ),
    );
  }

  /** Custom dish with uploaded photo (photoUrl = Supabase Storage public URL).
   *  Created without details, so ingredients/nutrition are auto-filled from
   *  the predefined library / name heuristic. */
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
      const patch: Prisma.DishUpdateInput = { ...this.missingDetailsPatch(existing) };
      if (dto.photoUrl && !existing.photoUrl) patch.photoUrl = dto.photoUrl;
      if (Object.keys(patch).length > 0) {
        return this.prisma.dish.update({ where: { id: existing.id }, data: patch });
      }
      return existing;
    }
    const details = this.detailsFor(dto.name);
    return this.prisma.dish.create({
      data: {
        name: dto.name,
        homeId,
        createdById: auth.id,
        photoUrl: dto.photoUrl ?? null,
        ingredients: details.ingredients,
        nutrition: details.nutrition as unknown as Prisma.InputJsonValue,
      },
    });
  }

  /** Admin edit of any dish visible to the home. Home dishes update in
   *  place; editing a system dish creates/updates this home's override copy
   *  (baseSlug = system slug) so other homes keep the original. Repeated
   *  edits — via the copy's id or the system id — update the same copy. */
  async updateDish(auth: AuthUser, homeId: string, dishId: string, dto: UpdateDishInput) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    const dish = await this.prisma.dish.findUnique({ where: { id: dishId } });
    if (!dish || (!dish.isSystem && dish.homeId !== homeId)) {
      throw new NotFoundException('Dish not found');
    }

    // Only fields actually sent count; photoUrl/slot may be explicitly null.
    const patch: Prisma.DishUpdateInput = {};
    if (dto.name !== undefined && dto.name !== null) {
      const name = dto.name.trim();
      if (!name) throw new BadRequestException('Dish name cannot be empty');
      patch.name = name;
    }
    if (dto.photoUrl !== undefined) patch.photoUrl = dto.photoUrl;
    if (dto.ingredients !== undefined && dto.ingredients !== null) {
      patch.ingredients = dto.ingredients.map((i) => i.trim()).filter(Boolean);
    }
    if (dto.slot !== undefined) patch.slot = dto.slot;
    const hasNutrition = dto.nutrition !== undefined && dto.nutrition !== null;
    if (Object.keys(patch).length === 0 && !hasNutrition) return dish;

    const mergeNutrition = (base: Dish): Prisma.InputJsonValue => {
      const current =
        base.nutrition && typeof base.nutrition === 'object' && !Array.isArray(base.nutrition)
          ? (base.nutrition as Record<string, unknown>)
          : {};
      return { ...current, ...dto.nutrition } as Prisma.InputJsonValue;
    };

    if (!dish.isSystem) {
      if (hasNutrition) patch.nutrition = mergeNutrition(dish);
      return this.prisma.dish.update({ where: { id: dish.id }, data: patch });
    }

    // System dish: edit this home's override copy, never the original.
    const existingCopy = dish.slug
      ? await this.prisma.dish.findFirst({
          where: { homeId, baseSlug: dish.slug },
          orderBy: { createdAt: 'asc' },
        })
      : null;
    if (existingCopy) {
      if (hasNutrition) patch.nutrition = mergeNutrition(existingCopy);
      return this.prisma.dish.update({ where: { id: existingCopy.id }, data: patch });
    }
    const data: Prisma.DishUncheckedCreateInput = {
      name: dish.name,
      slug: null,
      baseSlug: dish.slug,
      isSystem: false,
      slot: dish.slot,
      homeId,
      createdById: auth.id,
      photoUrl: dish.photoUrl,
      ingredients: dish.ingredients as Prisma.InputJsonValue,
      nutrition: hasNutrition ? mergeNutrition(dish) : (dish.nutrition as Prisma.InputJsonValue),
    };
    if (patch.name !== undefined) data.name = patch.name as string;
    if ('photoUrl' in patch) data.photoUrl = patch.photoUrl as string | null;
    if (patch.ingredients !== undefined) {
      data.ingredients = patch.ingredients as Prisma.InputJsonValue;
    }
    if ('slot' in patch) data.slot = patch.slot as MealSlot | null;
    return this.prisma.dish.create({ data });
  }
}
