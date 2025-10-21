import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

interface GoogleProfile {
  id: string;
  displayName: string;
  emails: Array<{ value: string }>;
  photos: Array<{ value: string }>;
}

interface User {
  id: string;
  email: string;
  displayName: string;
  googleId?: string | null;
  photoUrl?: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async validateGoogleUser(profile: GoogleProfile): Promise<User> {
    const { id, displayName, emails, photos } = profile;
    const email = emails[0]?.value;
    const photoUrl = photos[0]?.value;

    if (!email) {
      throw new Error('Email is required from Google profile');
    }

    if (!id) {
      throw new Error('Google ID is required');
    }

    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          displayName,
          googleId: id,
          photoUrl,
        },
      });
    } else if (!user.googleId) {
      user = await this.prisma.user.update({
        where: { email },
        data: { googleId: id, photoUrl },
      });
    }
    return user as User;
  }

  generateJwt(user: User): string {
    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
      displayName: user.displayName,
    });
  }
}
