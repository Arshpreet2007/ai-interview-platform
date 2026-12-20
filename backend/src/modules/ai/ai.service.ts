import { Injectable, InternalServerErrorException } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private readonly client: OpenAI;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set. Check backend/.env');
    }
    this.client = new OpenAI({ apiKey });
  }

  private async call(prompt: string, json = false): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: process.env.OPENAI_MODEL ?? 'gpt-6-luna',
        messages: [{ role: 'user', content: prompt }],
        ...(json ? { response_format: { type: 'json_object' as const } } : {}),
      });
      return response.choices[0].message.content ?? '';
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('OpenAI error:', message);
      throw new InternalServerErrorException('AI request failed');
    }
  }

  private parseJson(content: string) {
    const start = content.indexOf('{');
    const end = content.lastIndexOf('}');
    if (start === -1 || end === -1) {
      throw new Error('No JSON object found in: ' + content.slice(0, 200));
    }
    return JSON.parse(content.slice(start, end + 1));
  }

  async structureResume(rawText: string): Promise<{ skills: string[]; role: string; level: string; years: number }> {
    const truncated = rawText.slice(0, 6000);
    const prompt = `You are a resume parser. Extract structured data from the resume text below and return ONLY valid JSON with these fields:
- skills: array of strings (technical and soft skills, max 20)
- role: string (most recent or target job title)
- level: string (one of: "junior", "mid", "senior", "lead", "executive")
- years: number (total years of professional experience, 0 if unclear)
Resume:
${truncated}
Return ONLY the JSON object, no explanation, no markdown.`;
    try {
      const content = await this.call(prompt, true);
      return this.parseJson(content);
    } catch (error) {
      console.error('structureResume failed:', error);
      throw new InternalServerErrorException('Failed to parse resume structure');
    }
  }

  async generateQuestions(category: string, difficulty: string, resumeContext: { skills: string[]; role: string; level: string }): Promise<{ question: string; idealAnswer: string }[]> {
    try {
      const skills = (resumeContext?.skills ?? []).slice(0, 10).join(', ');
      const prompt = `You are an expert technical interviewer. Generate EXACTLY 5 ${difficulty} ${category} interview questions for a ${resumeContext?.level ?? 'mid'} ${resumeContext?.role ?? 'software engineer'}.
Candidate skills: ${skills}.
Return ONLY valid JSON in this exact shape, no markdown, no explanation:
{ "questions": [ { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" } ] }`;
      const content = await this.call(prompt, true);
      const parsed = this.parseJson(content);
      return parsed.questions ?? [];
    } catch (error) {
      console.error('generateQuestions failed:', error);
      throw new InternalServerErrorException('Failed to generate questions');
    }
  }

  async evaluateAnswer(question: string, idealAnswer: string, userAnswer: string, category: string): Promise<{ score: number; breakdown: { technicalCorrectness: number; completeness: number; clarityAndStructure: number; depthAndExamples: number }; strengths: string[]; improvements: string[]; modelAnswer: string }> {
    const isHR = category === 'HR';
    const rubric = isHR
      ? `Score using this rubric (total 10 points):\n- relevance (4 points)\n- starStructure (3 points)\n- communication (2 points)\n- specificity (1 point)`
      : `Score using this rubric (total 10 points):\n- technicalCorrectness (4 points)\n- completeness (3 points)\n- clarityAndStructure (2 points)\n- depthAndExamples (1 point)`;
    const prompt = `You are an expert interview coach evaluating a candidate's answer.
Question: ${question}
Ideal answer: ${idealAnswer}
Candidate's answer: ${userAnswer}
${rubric}
Return ONLY valid JSON, no markdown:
{ "score": number, "breakdown": { "technicalCorrectness": number, "completeness": number, "clarityAndStructure": number, "depthAndExamples": number }, "strengths": ["string"], "improvements": ["string"], "modelAnswer": "string" }`;
    try {
      const content = await this.call(prompt, true);
      return this.parseJson(content);
    } catch (error) {
      console.error('evaluateAnswer failed:', error);
      throw new InternalServerErrorException('Failed to evaluate answer');
    }
  }

  async generateRoadmap(topic: string): Promise<object> {
    const prompt = `Create a detailed learning roadmap for: ${topic}
Return ONLY valid JSON, no markdown:
{ "title": "string", "description": "string", "stages": [ { "title": "string", "duration": "string", "topics": ["string"] } ] }`;
    try {
      const content = await this.call(prompt, true);
      return this.parseJson(content);
    } catch (error) {
      console.error('generateRoadmap failed:', error);
      throw new InternalServerErrorException('Failed to generate roadmap');
    }
  }
  async generateJsonFromPrompt(prompt: string): Promise<object> {
    try {
      const content = await this.call(prompt, true);
      return this.parseJson(content);
    } catch (error) {
      console.error('generateJsonFromPrompt failed:', error);
      throw new InternalServerErrorException('Failed to generate roadmap');
    }
  }
  async chat(message: string, history: { role: string; content: string }[]): Promise<string> {
    const historyText = history
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');
    const prompt = `You are a helpful AI assistant for an interview preparation platform.\n\n${historyText}\nUser: ${message}\nAssistant:`;
    return this.call(prompt);
  }
}