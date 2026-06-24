import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getUsers(params?: { page?: number; pageSize?: number; search?: string }) {
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 10;
    const search = params?.search ?? "";

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          interviewSessions: { select: { id: true, status: true, score: true } },
          resumes: { where: { isActive: true }, select: { id: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total, page, pageSize };
  }

  async getStats(params?: { from?: string; to?: string }) {
    const now = new Date();
    const rawTo = params?.to ? new Date(params.to) : now;
    const rawFrom = params?.from ? new Date(params.from) : undefined;

    // If dates come from <input type="date" />, they are in YYYY-MM-DD form.
    // new Date('YYYY-MM-DD') is treated as UTC midnight, which can exclude
    // events later in the selected day.
    const validTo = Number.isNaN(rawTo.getTime()) ? now : rawTo;
    validTo.setHours(23, 59, 59, 999);

    const validFrom =
      rawFrom && !Number.isNaN(rawFrom.getTime())
        ? rawFrom
        : new Date(validTo.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Count active users: users who have at least one interview session in the date range
    const activeUserIds = await this.prisma.interviewSession.findMany({
      where: { createdAt: { gte: validFrom, lte: validTo } },
      select: { userId: true },
      distinct: ['userId'],
    });
    const totalUsers = activeUserIds.length;

    const [totalSessions, completedSessions, totalResumes] =
      await Promise.all([
        this.prisma.interviewSession.count({
          where: { createdAt: { gte: validFrom, lte: validTo } },
        }),
        this.prisma.interviewSession.count({
          where: {
            createdAt: { gte: validFrom, lte: validTo },
            status: 'completed',
          },
        }),
        this.prisma.resume.count({
          where: { isActive: true, createdAt: { lte: validTo } },
        }),
      ]);

    // ── Platform Summary metrics ──

    // Today's date boundaries
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Yesterday's date boundaries
    const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayEnd = new Date(todayEnd.getTime() - 24 * 60 * 60 * 1000);

    // Previous period (same length as current range, for growth comparison)
    const rangeLengthMs = validTo.getTime() - validFrom.getTime();
    const prevFrom = new Date(validFrom.getTime() - rangeLengthMs);
    const prevTo = new Date(validFrom.getTime() - 1);

    // ── Interviews today ──
    const interviewsToday = await this.prisma.interviewSession.count({
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
    });
    const interviewsYesterday = await this.prisma.interviewSession.count({
      where: { createdAt: { gte: yesterdayStart, lte: yesterdayEnd } },
    });
    const interviewsTodayGrowth = interviewsYesterday > 0
      ? Math.round(((interviewsToday - interviewsYesterday) / interviewsYesterday) * 100 * 10) / 10
      : 0;

    // ── Scheduled interviews (active) ──
    const scheduledInterviews = await this.prisma.interviewSession.count({
      where: { status: 'active' },
    });
    const prevScheduledInterviews = await this.prisma.interviewSession.count({
      where: { status: 'active', createdAt: { gte: prevFrom, lte: prevTo } },
    });
    const scheduledGrowth = prevScheduledInterviews > 0
      ? Math.round(((scheduledInterviews - prevScheduledInterviews) / prevScheduledInterviews) * 100 * 10) / 10
      : 0;

    // ── Completion rate within range ──
    const completionRate = totalSessions > 0
      ? Math.round((completedSessions / totalSessions) * 100)
      : 0;

    // Previous period stats for completion rate growth
    const [prevTotalSessions, prevCompletedSessions] = await Promise.all([
      this.prisma.interviewSession.count({
        where: { createdAt: { gte: prevFrom, lte: prevTo } },
      }),
      this.prisma.interviewSession.count({
        where: { createdAt: { gte: prevFrom, lte: prevTo }, status: 'completed' },
      }),
    ]);
    const prevCompletionRate = prevTotalSessions > 0
      ? Math.round((prevCompletedSessions / prevTotalSessions) * 100)
      : 0;
    const completionRateGrowth = prevCompletionRate > 0
      ? Math.round(((completionRate - prevCompletionRate) / prevCompletionRate) * 100 * 10) / 10
      : 0;

    // ── Average duration (minutes) ──
    // Approximate duration as minutes between createdAt and updatedAt for completed sessions
    const completedSessionsWithDuration = await this.prisma.interviewSession.findMany({
      where: {
        status: 'completed',
        createdAt: { gte: validFrom, lte: validTo },
      },
      select: { createdAt: true, updatedAt: true },
    });

    let avgDuration = 0;
    if (completedSessionsWithDuration.length > 0) {
      const totalMinutes = completedSessionsWithDuration.reduce((sum, s) => {
        const diffMs = s.updatedAt.getTime() - s.createdAt.getTime();
        return sum + Math.max(diffMs, 0);
      }, 0);
      avgDuration = Math.round((totalMinutes / completedSessionsWithDuration.length) / 60000);
    }

    // Previous period avg duration
    const prevCompletedSessionsWithDuration = await this.prisma.interviewSession.findMany({
      where: {
        status: 'completed',
        createdAt: { gte: prevFrom, lte: prevTo },
      },
      select: { createdAt: true, updatedAt: true },
    });
    let prevAvgDuration = 0;
    if (prevCompletedSessionsWithDuration.length > 0) {
      const totalMinutes = prevCompletedSessionsWithDuration.reduce((sum, s) => {
        const diffMs = s.updatedAt.getTime() - s.createdAt.getTime();
        return sum + Math.max(diffMs, 0);
      }, 0);
      prevAvgDuration = Math.round((totalMinutes / prevCompletedSessionsWithDuration.length) / 60000);
    }
    const avgDurationGrowth = prevAvgDuration > 0
      ? Math.round(((avgDuration - prevAvgDuration) / prevAvgDuration) * 100 * 10) / 10
      : 0;

    return {
      totalUsers,
      totalSessions,
      completedSessions,
      totalResumes,
      // Platform Summary
      interviewsToday,
      interviewsTodayGrowth,
      scheduledInterviews,
      scheduledGrowth,
      completionRate,
      completionRateGrowth,
      avgDuration,
      avgDurationGrowth,
    };
  }

  // ── Categories ──────────────────────────────────────────────────

  async getCategories() {
    const categories = await this.prisma.category.findMany({
      orderBy: { order: 'asc' },
    });

    // attach live interview counts per category name
    const counts = await this.prisma.interviewSession.groupBy({
      by: ['category'],
      _count: { _all: true },
    });
    const countMap = new Map(counts.map((c) => [c.category, c._count._all]));

    return categories.map((c) => ({
      ...c,
      interviewCount: countMap.get(c.name) ?? 0,
    }));
  }

  async createCategory(data: { name: string; icon?: string; order?: number }) {
    const existing = await this.prisma.category.findUnique({
      where: { name: data.name },
    });
    if (existing)
      throw new ConflictException('Category with this name already exists');
    return this.prisma.category.create({
      data: { name: data.name, icon: data.icon, order: data.order ?? 0 },
    });
  }

  async updateCategory(
    id: string,
    data: { name?: string; icon?: string; order?: number; isActive?: boolean },
  ) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found');
    return this.prisma.category.update({ where: { id }, data });
  }

  async deleteCategory(id: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found');
    return this.prisma.category.delete({ where: { id } });
  }

  // ── Activity Logs ───────────────────────────────────────────────

  async getActivityLogs(params: {
    page?: number;
    pageSize?: number;
    type?: string;
  }) {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const where = params.type ? { type: params.type } : {};

    const [items, total] = await Promise.all([
      this.prisma.activityLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.activityLog.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }

  // ── Tickets ─────────────────────────────────────────────────────

  async getTickets() {
    const tickets = await this.prisma.ticket.findMany({
      select: {
        id: true,
        subject: true,
        message: true,
        category: true,
        status: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
        replies: {
          select: { id: true, message: true, adminId: true, createdAt: true },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return tickets;
  }

  async replyToTicket(ticketId: string, adminId: string, message: string) {
    const ticket = await this.prisma.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) throw new NotFoundException('Ticket not found');

    const reply = await this.prisma.ticketReply.create({
      data: { ticketId, adminId, message },
    });

    // Also update status to in_progress if it's open
    if (ticket.status === 'open') {
      await this.prisma.ticket.update({
        where: { id: ticketId },
        data: { status: 'in_progress', updatedAt: new Date() },
      });
    } else {
      await this.prisma.ticket.update({
        where: { id: ticketId },
        data: { updatedAt: new Date() },
      });
    }

    return reply;
  }

  async updateTicketStatus(ticketId: string, status: string) {
    const ticket = await this.prisma.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) throw new NotFoundException('Ticket not found');

    const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
    if (!validStatuses.includes(status)) {
      throw new ConflictException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    return this.prisma.ticket.update({
      where: { id: ticketId },
      data: { status, updatedAt: new Date() },
    });
  }

  // ── Analytics ───────────────────────────────────────────────────

  async getAnalytics(params?: { from?: string; to?: string }) {
    const now = new Date();
    const rawTo = params?.to ? new Date(params.to) : now;
    const rawFrom = params?.from ? new Date(params.from) : undefined;

    // Handle YYYY-MM-DD parsing from the admin dashboard date inputs.
    // new Date('YYYY-MM-DD') is UTC midnight; to avoid timezone mismatches,
    // normalize both bounds to local day boundaries.
    const validTo = Number.isNaN(rawTo.getTime()) ? now : rawTo;

    const validFrom =
      rawFrom && !Number.isNaN(rawFrom.getTime())
        ? rawFrom
        : new Date(validTo.getTime() - 30 * 24 * 60 * 60 * 1000);

    const localDayStart = (d: Date) => {
      const x = new Date(d);
      x.setHours(0, 0, 0, 0);
      return x;
    };

    const localDayEnd = (d: Date) => {
      const x = new Date(d);
      x.setHours(23, 59, 59, 999);
      return x;
    };

    const since = localDayStart(validFrom);
    const to = localDayEnd(validTo);

    const sessions = await this.prisma.interviewSession.findMany({
      where: { createdAt: { gte: since, lte: to }, score: { not: null } },
      select: { score: true, createdAt: true, category: true, status: true },
    });

    const byDay = new Map<string, { sum: number; count: number }>();
    sessions.forEach((s) => {
      const day = s.createdAt.toISOString().slice(0, 10);
      const entry = byDay.get(day) ?? { sum: 0, count: 0 };
      entry.sum += s.score ?? 0;
      entry.count += 1;
      byDay.set(day, entry);
    });
    const scoreTrend = Array.from(byDay.entries())
      .map(([date, v]) => ({
        date,
        avgScore: Math.round((v.sum / v.count) * 10) / 10,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Completion rate by category (within range)
    const allSessions = await this.prisma.interviewSession.findMany({
      where: { createdAt: { gte: since, lte: to } },
      select: { category: true, status: true },
    });
    const byCategory = new Map<string, { total: number; completed: number }>();
    allSessions.forEach((s) => {
      const entry = byCategory.get(s.category) ?? { total: 0, completed: 0 };
      entry.total += 1;
      if (s.status === 'completed') entry.completed += 1;
      byCategory.set(s.category, entry);
    });
    const completionByCategory = Array.from(byCategory.entries()).map(
      ([category, v]) => ({
        category,
        total: v.total,
        completed: v.completed,
        rate: v.total ? Math.round((v.completed / v.total) * 100) : 0,
      }),
    );

    // User growth: signups per day (within range)
    const newUsers = await this.prisma.user.findMany({
      where: { createdAt: { gte: since, lte: to } },
      select: { createdAt: true },
    });
    const usersByDay = new Map<string, number>();
    newUsers.forEach((u) => {
      const day = u.createdAt.toISOString().slice(0, 10);
      usersByDay.set(day, (usersByDay.get(day) ?? 0) + 1);
    });
    const userGrowth = Array.from(usersByDay.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return { scoreTrend, completionByCategory, userGrowth };
  }
  async getUserDetail(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        twoFactorEnabled: true,
        failedAttempts: true,
        lockedUntil: true,
        interviewSessions: {
          select: {
            id: true,
            category: true,
            difficulty: true,
            status: true,
            score: true,
            createdAt: true,
            questions: { select: { id: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        resumes: {
          select: {
            id: true,
            originalName: true,
            fileSize: true,
            pages: true,
            isActive: true,
            createdAt: true,
            parsedRole: true,
            parsedLevel: true,
            parsedSkills: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        activityLogs: {
          select: {
            id: true,
            type: true,
            title: true,
            description: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        tickets: {
          select: {
            id: true,
            subject: true,
            category: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
  async updateUser(id: string, data: { name?: string; email?: string; role?: string }) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.email && { email: data.email }),
        ...(data.role && { role: data.role }),
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
  }
  
  async suspendUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({
      where: { id },
      data: { role: 'suspended' },
      select: { id: true, name: true, email: true, role: true },
    });
  }
  
  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.delete({ where: { id } });
    return { success: true, message: 'User deleted successfully' };
  }
}