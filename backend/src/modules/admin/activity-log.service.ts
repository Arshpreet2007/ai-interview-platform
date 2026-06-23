import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export type ActivityType =
  | 'user_registered'
  | 'interview_completed'
  | 'feedback_submitted'
  | 'interview_scheduled';

@Injectable()
export class ActivityLogService {
  constructor(private prisma: PrismaService) {}

  async log(
    type: ActivityType,
    title: string,
    description: string,
    userId?: string,
  ) {
    return this.prisma.activityLog.create({
      data: { type, title, description, userId },
    });
  }
}
