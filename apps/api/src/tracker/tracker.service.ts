import { BadRequestException, Injectable } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

/** Private per-user tracker. Every query is scoped to auth.id only;
 *  no home/Admin access path exists, so nobody can see another's entries. */
@Injectable()
export class TrackerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
  ) {}

  private istToday(): string {
    return new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  }

  async gymMonth(auth: AuthUser, month: string) {
    if (!/^\d{4}-\d{2}$/.test(month)) throw new BadRequestException('Invalid month');
    const [y, m] = month.split('-').map(Number);
    const from = new Date(Date.UTC(y, m - 1, 1));
    const to = new Date(Date.UTC(y, m, 1));
    const rows = await this.prisma.trackerEntry.findMany({
      where: { userId: auth.id, type: 'GYM', date: { gte: from, lt: to } },
      orderBy: { date: 'asc' },
    });
    const all = await this.prisma.trackerEntry.findMany({
      where: { userId: auth.id, type: 'GYM' },
      orderBy: { date: 'desc' },
      select: { date: true },
    });
    const doneSet = new Set(all.map((r) => r.date.toISOString().slice(0, 10)));
    // Streak: consecutive days ending today (or yesterday if today not yet done)
    let streak = 0;
    const cursor = new Date(`${this.istToday()}T00:00:00Z`);
    if (!doneSet.has(cursor.toISOString().slice(0, 10))) cursor.setUTCDate(cursor.getUTCDate() - 1);
    while (doneSet.has(cursor.toISOString().slice(0, 10))) {
      streak++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return {
      month,
      dates: rows.map((r) => r.date.toISOString().slice(0, 10)),
      total: all.length,
      streak,
    };
  }

  async toggleGym(auth: AuthUser, date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new BadRequestException('Invalid date');
    if (date > this.istToday()) throw new BadRequestException('Future date-a mark panna mudiyaadhu');
    await this.users.ensureProfile(auth);
    const d = new Date(`${date}T00:00:00Z`);
    const existing = await this.prisma.trackerEntry.findUnique({
      where: { userId_type_date: { userId: auth.id, type: 'GYM', date: d } },
    });
    if (existing) {
      await this.prisma.trackerEntry.delete({ where: { id: existing.id } });
      return { date, done: false };
    }
    await this.prisma.trackerEntry.create({ data: { userId: auth.id, type: 'GYM', date: d } });
    return { date, done: true };
  }
}
