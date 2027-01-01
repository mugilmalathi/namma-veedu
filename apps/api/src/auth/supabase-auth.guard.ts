import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { AuthUser } from './auth.types';

/**
 * Verifies Supabase Auth access tokens.
 * - Asymmetric keys (current Supabase default): verified against the project JWKS.
 * - Legacy HS256 secret: set SUPABASE_JWT_SECRET to verify locally.
 * - AUTH_DEV_MODE=true (local only): accepts `x-dev-user-id` header instead.
 */
@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  private jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    if (process.env.AUTH_DEV_MODE === 'true') {
      const devId = req.headers['x-dev-user-id'];
      if (typeof devId === 'string' && devId.length > 0) {
        req.user = {
          id: devId,
          email: req.headers['x-dev-email'],
          phone: req.headers['x-dev-phone'],
          name: req.headers['x-dev-name'],
        } satisfies AuthUser;
        return true;
      }
    }

    const header: string | undefined = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing access token');
    }
    const token = header.slice('Bearer '.length);

    try {
      const secret = process.env.SUPABASE_JWT_SECRET;
      let payload: Record<string, unknown>;
      if (secret) {
        const { payload: p } = await jwtVerify(
          token,
          new TextEncoder().encode(secret),
        );
        payload = p as Record<string, unknown>;
      } else {
        const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
        if (!url) throw new Error('SUPABASE_URL is not configured');
        this.jwks ??= createRemoteJWKSet(
          new URL(`${url}/auth/v1/.well-known/jwks.json`),
        );
        const { payload: p } = await jwtVerify(token, this.jwks);
        payload = p as Record<string, unknown>;
      }
      const meta = (payload.user_metadata ?? {}) as Record<string, unknown>;
      req.user = {
        id: String(payload.sub),
        email: typeof payload.email === 'string' ? payload.email : undefined,
        phone: typeof payload.phone === 'string' ? payload.phone : undefined,
        name:
          typeof meta.full_name === 'string'
            ? meta.full_name
            : typeof meta.name === 'string'
              ? meta.name
              : undefined,
      } satisfies AuthUser;
      return true;
    } catch (e) {
      console.error('Auth token verification failed:', e instanceof Error ? e.message : e);
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
