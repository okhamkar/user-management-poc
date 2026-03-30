import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignJWT, jwtVerify } from 'jose';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

@Injectable()
export class JwtTokenService {
  private readonly encoder = new TextEncoder();

  constructor(private readonly configService: ConfigService) {}

  async signAccessToken(
    payload: Pick<JwtPayload, 'sub' | 'email'>,
  ): Promise<string> {
    const secret = this.getSecret();
    const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN', '7d');

    return new SignJWT({ email: payload.email })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(payload.sub)
      .setIssuedAt()
      .setExpirationTime(expiresIn)
      .sign(secret);
  }

  async verifyAccessToken(token: string): Promise<JwtPayload> {
    const secret = this.getSecret();
    try {
      const { payload } = await jwtVerify(token, secret);
      const sub = payload.sub;
      const email = payload.email;
      if (typeof sub !== 'string' || typeof email !== 'string') {
        throw new UnauthorizedException(
          'Your session is invalid. Please sign in again.',
        );
      }
      return { sub, email };
    } catch (e) {
      if (e instanceof UnauthorizedException) {
        throw e;
      }
      throw new UnauthorizedException(
        'Your session has expired. Please sign in again.',
      );
    }
  }

  private getSecret(): Uint8Array {
    const raw = this.configService.get<string>('JWT_SECRET');
    if (!raw || raw.length < 16) {
      throw new Error('JWT_SECRET must be set and at least 16 characters');
    }
    return this.encoder.encode(raw);
  }
}
