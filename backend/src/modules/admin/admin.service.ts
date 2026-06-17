import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true, email: true, name: true, role: true, createdAt: true,
        sessions: { select: { id: true, status: true, score: true } },
        resumes: { where: { isActive: true }, select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStats() {
    const totalUsers = await this.prisma.user.count();
    const totalSessions = await this.prisma.interviewSession.count();
    const completedSessions = await this.prisma.interviewSession.count({ where: { status: 'completed' } });
    const totalResumes = await this.prisma.resume.count({ where: { isActive: true } });
    return { totalUsers, totalSessions, completedSessions, totalResumes };
  }

  // ── Categories ──────────────────────────────────────────────────

  async getCategories() {
    const categories = await this.prisma.category.findMany({
      orderBy: { order: 'asc' },
    });

    // attach live interview counts per category name
    const counts = await this.prisma.interviewSession.groupBy({
      by: ['category'],
      _count: { category: true },
    });
    const countMap = new Map(counts.map((c) => [c.category, c._count.category]));

    return categories.map((c) => ({
      ...c,
      interviewCount: countMap.get(c.name) ?? 0,
    }));
  }

  async createCategory(data: { name: string; icon?: string; order?: number }) {
    const existing = await this.prisma.category.findUnique({ where: { name: data.name } });
    if (existing) throw new ConflictException('Category with this name already exists');
    return this.prisma.category.create({
      data: { name: data.name, icon: data.icon, order: data.order ?? 0 },
    });
  }

  async updateCategory(id: string, data: { name?: string; icon?: string; order?: number; isActive?: boolean }) {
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

  async getActivityLogs(params: { page?: number; pageSize?: number; type?: string }) {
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
    return this.prisma.ticket.findMany({
      select: {
        id: true,
        subject: true,
        message: true,
        category: true,
        status: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Analytics ───────────────────────────────────────────────────

  async getAnalytics() {
    // Score trend: average score per day for last 30 days
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const sessions = await this.prisma.interviewSession.findMany({
      where: { createdAt: { gte: since }, score: { not: null } },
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
      .map(([date, v]) => ({ date, avgScore: Math.round((v.sum / v.count) * 10) / 10 }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Completion rate by category
    const allSessions = await this.prisma.interviewSession.findMany({
      select: { category: true, status: true },
    });
    const byCategory = new Map<string, { total: number; completed: number }>();
    allSessions.forEach((s) => {
      const entry = byCategory.get(s.category) ?? { total: 0, completed: 0 };
      entry.total += 1;
      if (s.status === 'completed') entry.completed += 1;
      byCategory.set(s.category, entry);
    });
    const completionByCategory = Array.from(byCategory.entries()).map(([category, v]) => ({
      category,
      total: v.total,
      completed: v.completed,
      rate: v.total ? Math.round((v.completed / v.total) * 100) : 0,
    }));

    // User growth: signups per day for last 30 days
    const newUsers = await this.prisma.user.findMany({
      where: { createdAt: { gte: since } },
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
}