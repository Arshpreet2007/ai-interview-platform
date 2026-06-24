import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';

@Injectable()
export class SessionService {
  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}

  async create(userId: string, dto: CreateSessionDto) {
    // Validate category dynamically from DB
    const validCategories = await this.prisma.category.findMany({
      where: { isActive: true },
      select: { name: true },
    });
    const validNames = validCategories.map((c) => c.name);
    if (validNames.length > 0 && !validNames.includes(dto.category)) {
      throw new BadRequestException(
        `category must be one of the following values: ${validNames.join(', ')}`,
      );
    }
    let resumeContext: { skills: string[]; role: string; level: string } = {
      skills: [],
      role: 'Software Engineer',
      level: 'mid',
    };

    if (dto.useResume) {
      const resume = await this.prisma.resume.findFirst({
        where: { userId, isActive: true },
      });
      if (!resume)
        throw new BadRequestException(
          'No active resume found. Upload a resume first.',
        );
      resumeContext = {
        skills: resume.parsedSkills,
        role: resume.parsedRole ?? 'Software Engineer',
        level: resume.parsedLevel ?? 'mid',
      };
    }

    const generated = await this.ai.generateQuestions(
      dto.category,
      dto.difficulty,
      resumeContext,
    );

    if (!generated.length) {
      throw new BadRequestException(
        'Failed to generate questions. Please try again.',
      );
    }

    const session = await this.prisma.interviewSession.create({
      data: {
        userId,
        category: dto.category,
        difficulty: dto.difficulty,
        status: 'active',
        questions: {
          create: generated.map((q, i) => ({
            question: q.question,
            idealAnswer: q.idealAnswer,
            order: i + 1,
          })),
        },
      },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: { id: true, question: true, order: true },
        },
      },
    });

    return {
      sessionId: session.id,
      category: session.category,
      difficulty: session.difficulty,
      totalQuestions: session.questions.length,
      questions: session.questions,
    };
  }

  async submitAnswer(userId: string, sessionId: string, dto: SubmitAnswerDto) {
    // Verify session belongs to user and is active
    const session = await this.prisma.interviewSession.findFirst({
      where: { id: sessionId, userId, status: 'active' },
    });
    if (!session) throw new NotFoundException('Active session not found');

    // Verify question belongs to session
    const question = await this.prisma.question.findFirst({
      where: { id: dto.questionId, sessionId },
    });
    if (!question) throw new NotFoundException('Question not found');
    if (question.answer)
      throw new ForbiddenException('Question already answered');

    // Touchpoint 3: Evaluate answer
    const evaluation = await this.ai.evaluateAnswer(
      question.question,
      question.idealAnswer,
      dto.answer,
      session.category,
    );

    // Save answer and feedback
    await this.prisma.question.update({
      where: { id: question.id },
      data: {
        answer: dto.answer,
        feedback: JSON.stringify({
          breakdown: evaluation.breakdown,
          strengths: evaluation.strengths,
          improvements: evaluation.improvements,
          modelAnswer: evaluation.modelAnswer,
        }),
        score: evaluation.score,
      },
    });

    // Check if all questions answered — if so, complete the session
    const unanswered = await this.prisma.question.count({
      where: { sessionId, answer: null },
    });

    if (unanswered === 0) {
      const allQuestions = await this.prisma.question.findMany({
        where: { sessionId },
        select: { score: true },
      });
      const avgScore = Math.round(
        allQuestions.reduce((sum, q) => sum + (q.score ?? 0), 0) /
          allQuestions.length,
      );
      await this.prisma.interviewSession.update({
        where: { id: sessionId },
        data: { status: 'completed', score: avgScore },
      });
    }

    return {
      questionId: question.id,
      score: evaluation.score,
      breakdown: evaluation.breakdown,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      modelAnswer: evaluation.modelAnswer,
    };
  }

  async getSessions(userId: string) {
    return this.prisma.interviewSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        category: true,
        difficulty: true,
        status: true,
        score: true,
        createdAt: true,
        questions: { select: { id: true } },
      },
    });
  }

  async getSession(userId: string, sessionId: string) {
    const session = await this.prisma.interviewSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            question: true,
            order: true,
            answer: true,
            score: true,
            feedback: true,
          },
        },
      },
    });

    if (!session) throw new NotFoundException('Session not found');
    return session;
  }
}
