'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const API = 'http://localhost:3000/api';

export default function LiveChatWidget() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  const initConversation = async (): Promise<string | null> => {
    const token = getToken();
    if (!token) {
      setError('Please log in to use the chat.');
      return null;
    }
    try {
      const res = await fetch(`${API}/chat/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ subject: 'Support Chat' }),
      });
      if (!res.ok) throw new Error('Failed to start conversation');
      const data = await res.json();
      setConversationId(data.id);
      return data.id;
    } catch {
      setError('Could not start a conversation. Are you logged in?');
      return null;
    }
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    setError('');
    const userMsg: Message = { role: 'user', content: input };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const token = getToken();
      if (!token) { setError('Please log in to use the chat.'); setLoading(false); return; }

      let convId = conversationId;
      if (!convId) convId = await initConversation();
      if (!convId) { setLoading(false); return; }

      const res = await fetch(`${API}/chat/conversations/${convId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: input }),
      });

      if (!res.ok) throw new Error('Failed to send message');
      const data = await res.json();
      const reply = data.message?.content || 'No response';
      setMessages([...updated, { role: 'assistant', content: reply }]);
    } catch {
      setMessages([...updated, { role: 'assistant', content: 'Error connecting to server.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: 400, border: '1px solid #ddd', borderRadius: 12, overflow: 'hidden', fontFamily: 'sans-serif', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
      <div style={{ background: '#6c47ff', color: '#fff', padding: '16px 20px', fontWeight: 600, fontSize: 16 }}>
        💬 Support Chat
      </div>
      <div style={{ height: 360, overflowY: 'auto', padding: 16, background: '#fafafa', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              background: m.role === 'user' ? '#6c47ff' : '#fff',
              color: m.role === 'user' ? '#fff' : '#333',
              padding: '10px 14px', borderRadius: 18, maxWidth: '75%',
              border: m.role === 'assistant' ? '1px solid #e0e0e0' : 'none',
              fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap'
            }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ background: '#fff', border: '1px solid #e0e0e0', padding: '10px 14px', borderRadius: 18, fontSize: 14, color: '#999' }}>
              Typing…
            </div>
          </div>
        )}
        {error && (
          <div style={{ background: '#fff0f0', border: '1px solid #ffcccc', padding: '10px 14px', borderRadius: 10, fontSize: 13, color: '#cc0000' }}>
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: 'flex', borderTop: '1px solid #eee', background: '#fff' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Type a message…"
          style={{ flex: 1, border: 'none', padding: '14px 16px', fontSize: 14, outline: 'none' }}
        />
        <button
          onClick={send}
          disabled={loading}
          style={{ background: loading ? '#a98bff' : '#6c47ff', color: '#fff', border: 'none', padding: '14px 20px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: 14 }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
