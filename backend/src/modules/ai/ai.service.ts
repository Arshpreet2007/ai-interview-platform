import { Injectable, InternalServerErrorException } from '@nestjs/common';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

@Injectable()
export class AiService {
  private async call(prompt: string): Promise<string> {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });
    if (!response.ok) {
      throw new InternalServerErrorException(`Groq error: ${response.statusText}`);
    }
    const data = await response.json() as { choices: { message: { content: string } }[] };
    return data.choices[0].message.content;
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
      const content = await this.call(prompt);
      const clean = content.replace(/```json|```/g, '').trim();
      return JSON.parse(clean);
    } catch {
      throw new InternalServerErrorException('Failed to parse resume structure');
    }
  }

  async generateQuestions(category: string, difficulty: string, resumeContext: { skills: string[]; role: string; level: string }): Promise<{ question: string; idealAnswer: string }[]> {
    const prompt = `You are an expert technical interviewer. Generate EXACTLY 5 ${difficulty} ${category} interview questions for a ${resumeContext.level} ${resumeContext.role}.
Candidate skills: ${resumeContext.skills.slice(0, 10).join(', ')}.
Return ONLY valid JSON in this exact shape, no markdown, no explanation:
{ "questions": [ { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" }, { "question": "string", "idealAnswer": "string" } ] }`;
    try {
      const content = await this.call(prompt);
      const clean = content.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      return parsed.questions ?? [];
    } catch {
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
      const content = await this.call(prompt);
      const clean = content.replace(/```json|```/g, '').trim();
      return JSON.parse(clean);
    } catch {
      throw new InternalServerErrorException('Failed to evaluate answer');
    }
  }

  async generateRoadmap(topic: string): Promise<object> {
    const prompt = `Create a detailed learning roadmap for: ${topic}
Return ONLY valid JSON, no markdown:
{ "title": "string", "description": "string", "stages": [ { "title": "string", "duration": "string", "topics": ["string"] } ] }`;
    try {
      const content = await this.call(prompt);
      const clean = content.replace(/```json|```/g, '').trim();
      return JSON.parse(clean);
    } catch {
      throw new InternalServerErrorException('Failed to generate roadmap');
    }
  }

  async chat(message: string, history: { role: string; content: string }[]): Promise<string> {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are a helpful AI assistant for an interview preparation platform.' },
          ...history,
          { role: 'user', content: message },
        ],
        temperature: 0.7,
      }),
    });
    if (!response.ok) throw new InternalServerErrorException('Chat failed');
    const data = await response.json() as { choices: { message: { content: string } }[] };
    return data.choices[0].message.content;
  }
}
