import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async getNotifications(userId: string) {
    const sessions = await this.prisma.interviewSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        category: true,
        difficulty: true,
        status: true,
        score: true,
        createdAt: true,
      },
    });

    const notifications = sessions.map((s) => ({
      id: s.id,
      type: s.status === 'completed' ? 'session_completed' : 'session_started',
      title:
        s.status === 'completed'
          ? `${s.category} session completed`
          : `${s.category} session started`,
      desc:
        s.score !== null && s.score !== undefined
          ? `You scored ${s.score}/10`
          : `${s.difficulty} difficulty`,
      time: s.createdAt,
      read: false,
    }));

    return notifications;
  }
}
