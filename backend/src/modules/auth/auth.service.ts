import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { ActivityLogService } from '../admin/activity-log.service';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private activityLogService: ActivityLogService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) throw new ConflictException('Email already in use');

    const hash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        name: dto.fullName,
        email: dto.email,
        password: hash,
      },
    });

    await this.activityLogService.log(
      'user_registered',
      'New user registered',
      `${user.name} joined the platform`,
      user.id,
    );

    return this.signToken(user.id, user.email, false);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (user?.lockedUntil && user.lockedUntil > new Date()) {
      const minutesLeft = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000,
      );
      throw new ForbiddenException(
        `Account locked. Try again in ${minutesLeft} minute(s).`,
      );
    }

    const validPassword = user
      ? await bcrypt.compare(dto.password, user.password)
      : false;

    if (!user || !validPassword) {
      if (user) {
        const attempts = user.failedAttempts + 1;
        const locked = attempts >= MAX_FAILED_ATTEMPTS;
        await this.prisma.user.update({
          where: { id: user.id },
          data: {
            failedAttempts: attempts,
            lockedUntil: locked
              ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
              : null,
          },
        });
      }
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedAttempts: 0, lockedUntil: null },
    });

    if (user.twoFactorEnabled) {
      return {
        pending: true,
        pending_token: this.jwt.sign(
          { sub: user.id, email: user.email, stage: '2fa_pending' },
          { expiresIn: '5m' },
        ),
      };
    }

    return this.signToken(user.id, user.email, dto.rememberMe ?? false);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    return user;
  }

  private signToken(userId: string, email: string, rememberMe: boolean) {
    const payload = { sub: userId, email };
    const expiresIn = rememberMe ? '30d' : '1d';
    return {
      access_token: this.jwt.sign(payload, { expiresIn }),
    };
  }
}