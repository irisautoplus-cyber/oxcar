import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Send, Loader2 } from 'lucide-react';

export default function ChatModal({ recipientEmail, recipientName, onClose }) {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  // Get or create conversation
  const { data: conversation } = useQuery({
    queryKey: ['conversation', user?.email, recipientEmail],
    queryFn: async () => {
      if (!user) return null;
      const convs = await base44.entities.Conversation.filter({
        $or: [
          { participant1_email: user.email, participant2_email: recipientEmail },
          { participant1_email: recipientEmail, participant2_email: user.email }
        ]
      });
      
      if (convs.length > 0) return convs[0];
      
      // Create new conversation
      return base44.entities.Conversation.create({
        participant1_email: user.email,
        participant1_name: user.full_name,
        participant2_email: recipientEmail,
        participant2_name: recipientName,
      });
    },
    enabled: !!user && !!recipientEmail,
  });

  // Get messages
  const { data: chatMessages = [] } = useQuery({
    queryKey: ['messages', conversation?.id],
    queryFn: () => conversation 
      ? base44.entities.ChatMessage.filter({ conversation_id: conversation.id }, 'created_date', 100)
      : [],
    enabled: !!conversation,
    refetchInterval: 2000,
  });

  useEffect(() => {
    setMessages(chatMessages);
  }, [chatMessages]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!conversation) return;
    
    const unsubscribe = base44.entities.ChatMessage.subscribe((event) => {
      if (event.data?.conversation_id === conversation.id) {
        if (event.type === 'create') {
          setMessages(prev => [...prev, event.data]);
        }
      }
    });

    return unsubscribe;
  }, [conversation]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !user || !conversation) return;

    setLoading(true);
    try {
      await base44.entities.ChatMessage.create({
        conversation_id: conversation.id,
        sender_email: user.email,
        sender_name: user.full_name,
        recipient_email: recipientEmail,
        content: input,
      });

      // Update conversation
      await base44.entities.Conversation.update(conversation.id, {
        last_message: input,
        last_message_time: new Date().toISOString(),
        last_message_sender: user.email,
      });

      setInput('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
    setLoading(false);
  };

  if (!user || !conversation) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md h-[500px] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md h-[500px] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="font-bold text-slate-800">{recipientName}</h2>
            <p className="text-xs text-slate-500">Messages directs</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              Aucun message pour le moment. Commencez la conversation !
            </div>
          ) : (
            messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.sender_email === user.email ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-2xl text-sm ${
                    msg.sender_email === user.email
                      ? 'bg-orange-500 text-white rounded-br-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.sender_email === user.email ? 'text-white/60' : 'text-slate-400'
                    }`}
                  >
                    {new Date(msg.created_date).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="px-4 py-3 border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Votre message..."
            className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white p-2 rounded-xl transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}