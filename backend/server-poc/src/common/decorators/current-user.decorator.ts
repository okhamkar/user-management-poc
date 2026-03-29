import { createParamDecorator, InternalServerErrorException, type ExecutionContext } from '@nestjs/common';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest<{ user?: JwtPayload }>();
    const user = request.user;
    if (!user) {
      throw new InternalServerErrorException(
        'CurrentUser requires JwtAuthGuard on the route',
      );
    }
    return user;
  },
);
