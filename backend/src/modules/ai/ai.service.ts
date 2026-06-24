import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type OllamaResponse = {
  response: string;
};

type GenerateQuestionsResponse = {
  questions: Array<{ question: string; idealAnswer: string }>;
};

type EvaluateAnswerResponse = {
  score: number;
  breakdown: {
    technicalCorrectness: number;
    completeness: number;
    clarityAndStructure: number;
    depthAndExamples: number;
  };
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
};

const MODEL = 'llama3.2';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly config: ConfigService) {}

  private async call(prompt: string): Promise<string> {
    const ollamaUrl =
      this.config.get<string>('OLLAMA_URL') ??
      'http://localhost:11434/api/generate';

    const response = await fetch(ollamaUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        prompt,
        stream: false,
        format: 'json',
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      this.logger.error(
        `Ollama request failed. url=${ollamaUrl} status=${response.status} statusText=${response.statusText} body=${text}`,
      );
      throw new InternalServerErrorException(
        `Ollama request failed (status ${response.status})`,
      );
    }

    const data = (await response.json()) as OllamaResponse;
    return data.response;
  }

  // --- Touchpoint 1: Resume structuring ---
  async structureResume(rawText: string): Promise<{
    skills: string[];
    role: string;
    level: string;
    years: number;
  }> {
    const truncated = rawText.slice(0, 6000);
    const prompt = `You are a resume parser. Extract structured data from the resume text below and return ONLY valid JSON with these fields:
- skills: array of strings (technical and soft skills, max 20)
- role: string (most recent or target job title)
- level: string (one of: "junior", "mid", "senior", "lead", "executive")
- years: number (total years of professional experience, 0 if unclear)

Resume:
${truncated}

Return ONLY the JSON object, no explanation.`;

    try {
      const content = await this.call(prompt);
      try {
        return JSON.parse(content) as {
          skills: string[];
          role: string;
          level: string;
          years: number;
        };
      } catch (e) {
        this.logger.error(`Failed to parse resume structure JSON: ${content}`);

        throw e;
      }
    } catch {
      throw new InternalServerErrorException(
        'Failed to parse resume structure',
      );
    }
  }

  // --- Touchpoint 2: Question generation ---
  async generateQuestions(
    category: string,
    difficulty: string,
    resumeContext: { skills: string[]; role: string; level: string },
  ): Promise<{ question: string; idealAnswer: string }[]> {
    const prompt = `You are an expert technical interviewer. Generate EXACTLY 5 ${difficulty} ${category} interview questions for a ${resumeContext.level} ${resumeContext.role}.
Candidate skills: ${resumeContext.skills.slice(0, 10).join(', ')}.

You MUST return exactly 5 questions, no more, no less.

Return ONLY valid JSON in this exact shape:
{ "questions": [ { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" } ] }

No explanation, only JSON.`;

    try {
      const content = await this.call(prompt);
      try {
        const parsed = JSON.parse(content) as GenerateQuestionsResponse;
        return parsed.questions ?? [];
      } catch (e) {
        this.logger.error(`Failed to parse generateQuestions JSON: ${content}`);

        throw e;
      }
    } catch {
      throw new InternalServerErrorException('Failed to generate questions');
    }
  }

  // --- Touchpoint 3: Answer evaluation ---
  async evaluateAnswer(
    question: string,
    idealAnswer: string,
    userAnswer: string,
    category: string,
  ): Promise<{
    score: number;
    breakdown: {
      technicalCorrectness: number;
      completeness: number;
      clarityAndStructure: number;
      depthAndExamples: number;
    };
    strengths: string[];
    improvements: string[];
    modelAnswer: string;
  }> {
    const isHR = category === 'HR';

    const rubric = isHR
      ? `Score using this rubric (total 10 points):
- relevance (4 points, 40%): Is the answer relevant to the question?
- starStructure (3 points, 30%): Does it follow Situation, Task, Action, Result?
- communication (2 points, 20%): Is it clear and well-communicated?
- specificity (1 point, 10%): Are specific examples or details given?`
      : `Score using this rubric (total 10 points):
- technicalCorrectness (4 points, 40%): Is the answer factually correct?
- completeness (3 points, 30%): Are all key points covered?
- clarityAndStructure (2 points, 20%): Is it well-organised and easy to follow?
- depthAndExamples (1 point, 10%): Are concrete examples or deeper insight provided?`;

    const prompt = `You are an expert interview coach evaluating a candidate's answer.

Question: ${question}

Ideal answer: ${idealAnswer}

Candidate's answer: ${userAnswer}

${rubric}

Return ONLY valid JSON with this exact shape:
{
  "score": <weighted sum out of 10, integer>,
  "breakdown": {
    "technicalCorrectness": <0-4>,
    "completeness": <0-3>,
    "clarityAndStructure": <0-2>,
    "depthAndExamples": <0-1>
  },
  "strengths": ["<what they did well>", "<max 3 items>"],
  "improvements": ["<how to improve>", "<max 3 items>"],
  "modelAnswer": "<concise ideal answer in 2-3 sentences>"
}

No explanation, only JSON.`;

    try {
      const content = await this.call(prompt);
      const parsed = JSON.parse(content) as EvaluateAnswerResponse;
      // Clamp score to 0-10
      parsed.score = Math.min(10, Math.max(0, Math.round(parsed.score)));
      return parsed;
    } catch {
      throw new InternalServerErrorException('Failed to evaluate answer');
    }
  }
}
