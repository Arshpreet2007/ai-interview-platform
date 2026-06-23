import {
  Injectable,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as crypto from 'crypto';
import * as path from 'path';
import { PrismaService } from '../../prisma/prisma.service';
import { AiService } from '../ai/ai.service';

const { PDFParse } = require('pdf-parse');

const MAX_SIZE = 5 * 1024 * 1024;
const MIN_SIZE = 1 * 1024;
const MIN_TEXT = 100;
const MAX_PAGES = 10;
const PDF_MAGIC = Buffer.from('%PDF');
const DAILY_LIMIT = 7;
const BURST_WINDOW_MS = 30 * 1000;

@Injectable()
export class ResumeService {
  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}

  async upload(userId: string, file: Express.Multer.File) {
    const recentUpload = await this.prisma.resumeUploadLog.findFirst({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - BURST_WINDOW_MS) },
      },
    });
    if (recentUpload) {
      throw new HttpException(
        'Please wait 30 seconds between uploads',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const dailyCount = await this.prisma.resumeUploadLog.count({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });
    if (dailyCount >= DAILY_LIMIT) {
      throw new HttpException(
        'Daily upload limit of 7 reached. Try again tomorrow.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const { text, pages, storedName } = await this.validate(file);

    // Touchpoint 1: Structure resume with AI
    const parsed = await this.ai.structureResume(text);

    await this.prisma.resume.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });

    const resume = await this.prisma.resume.create({
      data: {
        userId,
        storedName,
        originalName: file.originalname,
        fileSize: file.size,
        pages,
        characters: text.length,
        isActive: true,
        parsedSkills: parsed.skills ?? [],
        parsedRole: parsed.role ?? null,
        parsedLevel: parsed.level ?? null,
        parsedYears: parsed.years ?? null,
      },
    });

    await this.prisma.resumeUploadLog.create({ data: { userId } });

    return {
      message: 'Resume uploaded and analysed successfully',
      resumeId: resume.id,
      pages,
      characters: text.length,
      parsed: {
        role: parsed.role,
        level: parsed.level,
        years: parsed.years,
        skills: parsed.skills,
      },
      uploadsRemainingToday: DAILY_LIMIT - dailyCount - 1,
    };
  }

  private async validate(file: Express.Multer.File) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf' || file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF files are allowed');
    }

    if (!file.buffer.slice(0, 4).equals(PDF_MAGIC)) {
      throw new BadRequestException('File is not a valid PDF');
    }

    if (file.size > MAX_SIZE) {
      throw new BadRequestException('File must be 5 MB or smaller');
    }
    if (file.size < MIN_SIZE) {
      throw new BadRequestException('File is too small or empty');
    }

    let parsed: { text: string; numpages: number };
    try {
      const parser = new PDFParse({ verbosity: 0, data: file.buffer });
      const result = await parser.getText();
      parsed = { text: result.text, numpages: result.pages.length };
    } catch {
      throw new BadRequestException(
        'Could not parse PDF — file may be corrupt',
      );
    }

    const text = parsed.text?.trim() ?? '';
    if (text.length < MIN_TEXT) {
      throw new BadRequestException(
        'PDF appears to be a scanned image with no extractable text',
      );
    }

    if (parsed.numpages > MAX_PAGES) {
      throw new BadRequestException(
        `Resume must be ${MAX_PAGES} pages or fewer`,
      );
    }

    const storedName = `${crypto.randomUUID()}.pdf`;
    return { text, pages: parsed.numpages, storedName };
  }
}
