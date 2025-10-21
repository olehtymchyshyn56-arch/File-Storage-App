import {
  Controller,
  Get,
  Req,
  UseGuards,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { GoogleAuthGuard } from './strategies/google.strategy';
import type { Response, Request } from 'express';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    displayName: string;
    googleId?: string | null;
    photoUrl?: string | null;
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleAuth() {
    return HttpStatus.OK;
  }

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  googleAuthRedirect(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({ message: 'Authentication failed' });
      }

      const token = this.authService.generateJwt(user);

      res.cookie('token', token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const frontendUrl =
        this.configService.get<string>('FRONTEND_SUCCESS_REDIRECT') ||
        'http://localhost:5173/auth/callback';

      return res.redirect(frontendUrl);
    } catch (error) {
      console.error('Auth redirect error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  @Get('logout')
  logout(@Res() res: Response) {
    res.clearCookie('token');
    return res.json({ message: 'Logged out successfully' });
  }
}
