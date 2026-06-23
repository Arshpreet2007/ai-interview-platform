export type MessageRole = 'user' | 'assistant';
export interface Message { id: string; role: MessageRole; content: string; timestamp: Date; }
export interface Ticket { id: string; ticketNumber: string; userMessage: string; aiResponse: string; status: 'open' | 'in_progress' | 'resolved'; priority: 'low' | 'medium' | 'high'; createdAt: Date; }
export interface SendMessagePayload { message: string; conversationHistory: { role: MessageRole; content: string }[]; }
export interface ChatApiResponse { reply: string; ticket: Ticket; }
