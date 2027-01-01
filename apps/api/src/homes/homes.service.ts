import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import type { AuthUser } from '../auth/auth.types';
import { requireMembership } from '../common/membership';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

function makeInviteCode(homeName: string): string {
  const base = homeName.replace(/[^A-Za-z]/g, '').slice(0, 5).toUpperCase() || 'VEEDU';
  const suffix = randomBytes(2).toString('hex').slice(0, 2).toUpperCase();
  return `${base}${suffix}`;
}

@Injectable()
export class HomesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly notifications: NotificationsService,
  ) {}

  async createHome(auth: AuthUser, dto: { homeName: string; yourName?: string; avatarKey?: string }) {
    await this.users.ensureProfile(auth);
    if (dto.yourName || dto.avatarKey) {
      await this.users.updateProfile(auth, { name: dto.yourName, avatarKey: dto.avatarKey });
    }
    const home = await this.prisma.home.create({
      data: {
        name: dto.homeName,
        createdById: auth.id,
        members: { create: { userId: auth.id, role: 'ADMIN' } },
      },
    });
    const invite = await this.createInviteRow(home.id, auth.id, home.name);
    return { home, role: 'ADMIN' as const, inviteCode: invite.code };
  }

  private async createInviteRow(homeId: string, userId: string, homeName: string) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.invite.create({
          data: { homeId, createdById: userId, code: makeInviteCode(homeName) },
        });
      } catch {
        // code collision; retry with a new suffix
      }
    }
    throw new BadRequestException('Could not create invite code, try again');
  }

  async previewInvite(code: string) {
    const invite = await this.prisma.invite.findUnique({
      where: { code: code.toUpperCase() },
      include: { home: { include: { members: { where: { role: 'ADMIN' }, include: { user: true } } } } },
    });
    if (!invite) throw new NotFoundException('Invite code not found');
    return {
      homeId: invite.homeId,
      homeName: invite.home.name,
      adminName: invite.home.members[0]?.user.name ?? '',
    };
  }

  async joinHome(auth: AuthUser, dto: { code: string; yourName?: string; avatarKey?: string }) {
    await this.users.ensureProfile(auth);
    if (dto.yourName || dto.avatarKey) {
      await this.users.updateProfile(auth, { name: dto.yourName, avatarKey: dto.avatarKey });
    }
    const invite = await this.prisma.invite.findUnique({
      where: { code: dto.code.toUpperCase() },
      include: { home: true },
    });
    if (!invite) throw new NotFoundException('Invite code not found');
    if (invite.expiresAt && invite.expiresAt < new Date()) {
      throw new BadRequestException('This invite has expired');
    }
    if (invite.usedCount >= invite.maxUses) {
      throw new BadRequestException('This invite has reached its limit');
    }
    const existing = await this.prisma.homeMember.findUnique({
      where: { homeId_userId: { homeId: invite.homeId, userId: auth.id } },
    });
    if (existing) {
      return { home: invite.home, role: existing.role, alreadyMember: true };
    }
    let member;
    try {
      member = await this.prisma.$transaction(async (tx) => {
      const m = await tx.homeMember.create({
        data: { homeId: invite.homeId, userId: auth.id, role: 'MEMBER' },
      });
      await tx.invite.update({
        where: { id: invite.id },
        data: { usedCount: { increment: 1 } },
      });
        return m;
      });
    } catch (e: unknown) {
      // Race / double-tap: membership already created.
      if ((e as { code?: string })?.code === 'P2002') {
        const m = await this.prisma.homeMember.findUnique({
          where: { homeId_userId: { homeId: invite.homeId, userId: auth.id } },
        });
        if (m) return { home: invite.home, role: m.role, alreadyMember: true };
      }
      throw e;
    }
    const profile = await this.prisma.user.findUnique({ where: { id: auth.id } });
    // Notification failure must never fail the join itself.
    await this.notifications.notifyHomeAdmins(
      invite.homeId,
      auth.id,
      'MEMBER_JOINED',
      `${profile?.name || 'A new member'} joined ${invite.home.name}`,
      '',
      { tab: 'more' },
    ).catch(() => undefined);
    return { home: invite.home, role: member.role, alreadyMember: false };
  }

  async getHome(auth: AuthUser, homeId: string) {
    const me = await requireMembership(this.prisma, homeId, auth.id);
    const home = await this.prisma.home.findUniqueOrThrow({
      where: { id: homeId },
      include: {
        members: {
          include: { user: true },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    const invite =
      me.role === 'ADMIN'
        ? await this.prisma.invite.findFirst({
            where: { homeId },
            orderBy: { createdAt: 'desc' },
          })
        : null;
    return {
      id: home.id,
      name: home.name,
      myRole: me.role,
      inviteCode: invite?.code ?? null, // Members never receive the invite code
      members: home.members.map((m) => ({
        userId: m.userId,
        name: m.user.name,
        role: m.role,
        avatarKey: m.user.avatarKey,
        profilePhotoUrl: m.user.profilePhotoUrl,
        isMe: m.userId === auth.id,
      })),
    };
  }

  async regenerateInvite(auth: AuthUser, homeId: string) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    const home = await this.prisma.home.findUniqueOrThrow({ where: { id: homeId } });
    const invite = await this.createInviteRow(homeId, auth.id, home.name);
    return { inviteCode: invite.code };
  }

  async removeMember(auth: AuthUser, homeId: string, userId: string) {
    await requireMembership(this.prisma, homeId, auth.id, ['ADMIN']);
    if (userId === auth.id) throw new BadRequestException('Admin cannot remove themselves');
    await this.prisma.homeMember.deleteMany({ where: { homeId, userId } });
    return { ok: true };
  }
}
