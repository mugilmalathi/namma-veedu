import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /** Upserts the profile row for the authenticated Supabase user. */
  async ensureProfile(auth: AuthUser) {
    // Supabase JWTs carry empty strings (e.g. phone="" for email users).
    // Storing "" collides with the unique indexes for the second such user,
    // which previously made Join-as-Member fail with a 500. Normalise to null.
    const email = auth.email?.trim() ? auth.email.trim() : null;
    const phone = auth.phone?.trim() ? auth.phone.trim() : null;
    try {
      return await this.prisma.user.upsert({
        where: { id: auth.id },
        update: { email: email ?? undefined, phone: phone ?? undefined },
        create: { id: auth.id, email, phone, name: auth.name ?? '' },
      });
    } catch (e: unknown) {
      // Unique email/phone already held by another row: keep the profile
      // usable instead of 500-ing; identity is the Supabase user id.
      if ((e as { code?: string })?.code === 'P2002') {
        return this.prisma.user.upsert({
          where: { id: auth.id },
          update: {},
          create: { id: auth.id, name: auth.name ?? '' },
        });
      }
      throw e;
    }
  }

  async me(auth: AuthUser) {
    const profile = await this.ensureProfile(auth);
    const memberships = await this.prisma.homeMember.findMany({
      where: { userId: auth.id },
      include: { home: true },
      orderBy: { createdAt: 'asc' },
    });
    // Returning users land on profile/home select; Create/Join is only for
    // accounts with zero memberships. The web app branches on this list.
    return {
      profile,
      homes: memberships.map((m) => ({
        homeId: m.homeId,
        homeName: m.home.name,
        role: m.role,
      })),
    };
  }

  async updateProfile(
    auth: AuthUser,
    dto: { name?: string; avatarKey?: string | null; profilePhotoUrl?: string | null },
  ) {
    await this.ensureProfile(auth);
    // Profile photo/avatar/name are per-account: updating here can never
    // change another member's profile.
    return this.prisma.user.update({
      where: { id: auth.id },
      data: {
        name: dto.name,
        avatarKey: dto.avatarKey,
        profilePhotoUrl: dto.profilePhotoUrl,
      },
    });
  }
}
