import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  // ── Conversations ─────────────────────────────────────────────

  async createConversation(userId: string, subject: string) {
    return this.prisma.chatConversation.create({
      data: { userId, subject },
      include: { messages: true },
    });
  }

  async getConversations(userId: string) {
    return this.prisma.chatConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: { messages: { orderBy: { createdAt: 'asc' }, take: 1 } },
    });
  }

  async getConversation(id: string, userId: string) {
    const conv = await this.prisma.chatConversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!conv) throw new NotFoundException('Conversation not found');
    if (conv.userId !== userId) throw new BadRequestException('Not your conversation');
    return conv;
  }

  // ── Messages & AI response ────────────────────────────────────

  async sendMessage(
    userId: string,
    conversationId: string,
    content: string,
  ) {
    // 1. Verify conversation belongs to user
    const conv = await this.prisma.chatConversation.findUnique({
      where: { id: conversationId },
    });
    if (!conv) throw new NotFoundException('Conversation not found');
    if (conv.userId !== userId) throw new BadRequestException('Not your conversation');

    // 2. Save user message
    await this.prisma.chatMessage.create({
      data: {
        conversationId,
        role: 'user',
        content,
      },
    });

    // 3. Get conversation history for context
    const history = await this.prisma.chatMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 20, // last 20 messages as context
    });

    // 4. Build prompt and call Ollama
    const context = history
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const prompt = `You are a friendly and helpful AI support assistant for an interview preparation platform. 
Your name is "InterviewBot". Respond helpfully and concisely.

IMPORTANT RULES:
- If the user reports a bug, a technical issue, or a problem that requires human intervention, respond with a message that says you've created a support ticket and end your response with the exact marker: [TICKET_REQUIRED: <category>]
  where category is one of: bug, feature, account, billing, other
- If the user just has a general question, answer it conversationally without the ticket marker.

Conversation so far:
${context}

User: ${content}
Assistant:`;

    let aiResponse: string;
    try {
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        }),
      });
      const data = (await groqRes.json()) as { choices: { message: { content: string } }[] };
      aiResponse = data.choices[0].message.content.trim();
    } catch {
      aiResponse =
        "I'm sorry, I'm having trouble connecting to my AI service right now. Please try again later.";
    }

    // 5. Check if a ticket needs to be created
    const ticketMarker = '[TICKET_REQUIRED:';
    let ticketId: string | null = null;

    if (aiResponse.includes(ticketMarker)) {
      // Extract category from marker
      const startIdx = aiResponse.indexOf(ticketMarker) + ticketMarker.length;
      const endIdx = aiResponse.indexOf(']', startIdx);
      const category = aiResponse.substring(startIdx, endIdx).trim();

      // Clean the AI response (remove the marker line)
      aiResponse = aiResponse.replace(/\[TICKET_REQUIRED:.*?\]/g, '').trim();

      // Create a ticket
      const ticket = await this.prisma.ticket.create({
        data: {
          userId,
          subject: `Support Chat: ${conv.subject || 'Issue reported in chat'}`,
          message: `From chat conversation ${conversationId}:\n\nUser said: "${content}"\n\nAI identified this needs human support. Category: ${category}`,
          category,
          status: 'open',
        },
      });
      ticketId = ticket.id;

      // Link ticket to conversation
      await this.prisma.chatConversation.update({
        where: { id: conversationId },
        data: { ticketId: ticket.id },
      });

      // Append ticket info to AI response
      aiResponse += `\n\nI've created a support ticket (#${ticket.id.slice(0, 8)}) and our team will get back to you shortly.`;
    }

    // 6. Save AI response
    const saved = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        role: 'assistant',
        content: aiResponse,
      },
    });

    // 7. Update conversation updatedAt
    await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return { message: saved, ticketId };
  }

  async getAdminConversations() {
    return this.prisma.chatConversation.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });
  }
}