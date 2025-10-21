import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  googleId?: string | null;
  photoUrl?: string | null;
}

interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export const User = createParamDecorator(
  (data: string, ctx: ExecutionContext): any => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    return data ? user?.[data as keyof AuthenticatedUser] : user;
  },
);
