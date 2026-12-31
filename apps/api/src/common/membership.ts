import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

/** Returns the caller's membership or throws. Server-side role enforcement lives here. */
export async function requireMembership(
  prisma: PrismaService,
  homeId: string,
  userId: string,
  roles?: Role[],
) {
  const member = await prisma.homeMember.findUnique({
    where: { homeId_userId: { homeId, userId } },
  });
  if (!member) throw new NotFoundException('Home not found');
  if (roles && !roles.includes(member.role)) {
    throw new ForbiddenException(
      roles.includes(Role.ADMIN)
        ? 'Only the Admin can do this'
        : 'Only Members can do this',
    );
  }
  return member;
}
