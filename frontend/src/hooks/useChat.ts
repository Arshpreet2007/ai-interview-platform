import { useState, useCallback, useRef } from 'react';
import { Message, Ticket } from '../types/chat.types';
import { chatService } from '../services/chat.service';
function generateId() { return Math.random().toString(36).slice(2, 10); }
const WELCOME: Message = { id: 'welcome', role: 'assistant', content: "Hi there! I'm your AI support agent. How can I help you today?", timestamp: new Date() };
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = useCallback(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, []);
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;
    const userMessage: Message = { id: generateId(), role: 'user', content: content.trim(), timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);
    const history = messages.filter((m) => m.id !== 'welcome').map((m) => ({ role: m.role, content: m.content }));
    try {
      const { reply, ticket } = await chatService.sendMessage({ message: content.trim(), conversationHistory: [...history, { role: 'user', content: content.trim() }] });
      setMessages((prev) => [...prev, { id: generateId(), role: 'assistant', content: reply, timestamp: new Date() }]);
      setTickets((prev) => [ticket, ...prev]);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
      setMessages((prev) => [...prev, { id: generateId(), role: 'assistant', content: 'Sorry, I ran into an issue. Please try again.', timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
      setTimeout(scrollToBottom, 50);
    }
  }, [messages, isLoading, scrollToBottom]);
  const updateTicketStatus = useCallback(async (ticketId: string, status: 'open' | 'in_progress' | 'resolved') => {
    try {
      await chatService.updateTicketStatus(ticketId, status);
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
    } catch { setError('Failed to update ticket status.'); }
  }, []);
  return { messages, tickets, isLoading, error, messagesEndRef, sendMessage, updateTicketStatus };
}
