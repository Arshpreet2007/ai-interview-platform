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

    if (dto.fullName.toLowerCase() === 'admin') {
      throw new ConflictException('This display name is reserved');
    }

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

  async adminLogin(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user || user.role !== 'admin') {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const validPassword = await bcrypt.compare(dto.password, user.password);
    if (!validPassword) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    return this.signToken(user.id, user.email, false);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (user && user.role === 'admin') {
      throw new UnauthorizedException('Invalid credentials');
    }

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
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    return user;
  }

  async deleteAccount(userId: string) {
    // Delete in dependency order to avoid FK issues.
    // Note: Prisma handles transaction consistency.
    await this.prisma.$transaction(async (prisma) => {
      // Interview sessions and their questions
      const sessions = await prisma.interviewSession.findMany({
        where: { userId },
        select: { id: true },
      });

      for (const s of sessions) {
        await prisma.question.deleteMany({ where: { sessionId: s.id } });
      }
      await prisma.interviewSession.deleteMany({ where: { userId } });

      // Resumes + logs
      await prisma.resumeUploadLog.deleteMany({ where: { userId } });
      await prisma.resume.deleteMany({ where: { userId } });

      // Tickets + replies
      const tickets = await prisma.ticket.findMany({
        where: { userId },
        select: { id: true },
      });
      for (const t of tickets) {
        await prisma.ticketReply.deleteMany({ where: { ticketId: t.id } });
      }
      // Chat conversations for this user
      const conversations = await prisma.chatConversation.findMany({
        where: { userId },
        select: { id: true },
      });

      for (const c of conversations) {
        await prisma.chatMessage.deleteMany({ where: { conversationId: c.id } });
      }
      await prisma.chatConversation.deleteMany({ where: { userId } });

      await prisma.ticket.deleteMany({ where: { userId } });

      // Backups + activity logs + roadmaps
      await prisma.backupCode.deleteMany({ where: { userId } });
      await prisma.roadmap.deleteMany({ where: { userId } });
      await prisma.activityLog.deleteMany({ where: { userId } });

      // Finally delete the user
      await prisma.user.delete({ where: { id: userId } });
    });

    return { message: 'Account deleted' };
  }

  private signToken(userId: string, email: string, rememberMe: boolean) {
    const payload = { sub: userId, email };
    const expiresIn = rememberMe ? '30d' : '1d';
    return {
      access_token: this.jwt.sign(payload, { expiresIn }),
    };
  }
}

