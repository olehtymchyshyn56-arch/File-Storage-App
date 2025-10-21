import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

interface JwtPayload {
  sub: string;
  email: string;
  displayName: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) => {
          console.log('JWT Strategy request cookies:', request?.cookies);
          const token = request?.cookies?.token || null;
          console.log('JWT Strategy extracting token from cookies:', token ? 'Token found' : 'No token');
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return
          return token;
        },
      ]),
      secretOrKey: config.get<string>('JWT_SECRET') || '',
      ignoreExpiration: false,
    });
  }

  validate(payload: JwtPayload) {
    console.log('JWT Strategy validate called with payload:', payload);
    return {
      userId: payload.sub,
      email: payload.email,
      displayName: payload.displayName,
    };
  }
}
