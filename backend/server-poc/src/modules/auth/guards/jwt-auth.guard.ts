import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtTokenService } from '../jwt-token.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtTokenService: JwtTokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      user?: unknown;
    }>();
    const header = request.headers.authorization;
    if (!header?.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedException(
        'Sign in first, or send a valid access token in the Authorization header.',
      );
    }
    const token = header.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException(
        'Sign in first, or send a valid access token in the Authorization header.',
      );
    }
    const payload = await this.jwtTokenService.verifyAccessToken(token);
    request.user = payload;
    return true;
  }
}
