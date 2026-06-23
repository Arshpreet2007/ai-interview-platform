import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RoadmapService {
  constructor(private prisma: PrismaService) {}

  async create(
    userId: string,
    dto: { topic: string; data: any; completed?: string[] },
  ) {
    const roadmap = await this.prisma.roadmap.create({
      data: {
        userId,
        topic: dto.topic,
        data: dto.data,
        completed: dto.completed ?? [],
      },
    });
    return roadmap;
  }

  async findAll(userId: string) {
    return this.prisma.roadmap.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        topic: true,
        createdAt: true,
        data: true,
        completed: true,
      },
    });
  }

  async update(userId: string, id: string, dto: { completed: string[] }) {
    const roadmap = await this.prisma.roadmap.findFirst({
      where: { id, userId },
    });
    if (!roadmap) throw new NotFoundException('Roadmap not found');

    return this.prisma.roadmap.update({
      where: { id },
      data: { completed: dto.completed },
      select: {
        id: true,
        topic: true,
        createdAt: true,
        data: true,
        completed: true,
      },
    });
  }

  async delete(userId: string, id: string) {
    const roadmap = await this.prisma.roadmap.findFirst({
      where: { id, userId },
    });
    if (!roadmap) throw new NotFoundException('Roadmap not found');

    await this.prisma.roadmap.delete({ where: { id } });
    return { message: 'Roadmap deleted' };
  }
}
