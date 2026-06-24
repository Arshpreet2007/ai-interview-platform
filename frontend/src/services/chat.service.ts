import { ChatApiResponse, SendMessagePayload } from '../types/chat.types';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}';
export const chatService = {
  async sendMessage(payload: SendMessagePayload): Promise<ChatApiResponse> {
    const response = await fetch(`${API_BASE_URL}/chat/message`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!response.ok) { const error = await response.json().catch(() => ({})); throw new Error(error.message || `Request failed with status ${response.status}`); }
    return response.json();
  },
  async updateTicketStatus(ticketId: string, status: 'open' | 'in_progress' | 'resolved') {
    const response = await fetch(`${API_BASE_URL}/chat/tickets/${ticketId}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    if (!response.ok) throw new Error('Failed to update ticket');
    return response.json();
  },
};
