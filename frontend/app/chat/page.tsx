import LiveChatWidget from '@/components/chat/LiveChatWidget';

export default function ChatPage() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0eef8' }}>
      <LiveChatWidget />
    </main>
  );
}
