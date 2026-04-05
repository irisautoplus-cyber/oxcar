import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Send, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

export default function PaidChatModal({ isOpen, onClose, vendorEmail, vendorName, user, itemType, itemId, itemName }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef(null);

  const { data: chatAccess } = useQuery({
    queryKey: ['chatAccess', user?.email, vendorEmail, itemId],
    queryFn: () => user ? base44.entities.ChatAccess.filter({
      user_email: user.email,
      vendor_email: vendorEmail,
      item_id: itemId
    }).then(results => results?.[0]) : null,
    enabled: !!user && isOpen,
  });

  const { data: existingMessages } = useQuery({
    queryKey: ['chatMessages', user?.email, vendorEmail, itemId],
    queryFn: () => user ? base44.asServiceRole.entities.ChatMessage.filter({
      conversation_id: `${user.email}_${vendorEmail}_${itemId}`
    }, '-created_date', 100) : [],
    enabled: !!user && isOpen && !!chatAccess,
  });

  useEffect(() => {
    if (existingMessages) {
      setMessages(existingMessages);
    }
  }, [existingMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !user || !chatAccess) return;

    setSendingMessage(true);
    try {
      const conversationId = `${user.email}_${vendorEmail}_${itemId}`;
      await base44.entities.ChatMessage.create({
        conversation_id: conversationId,
        sender_email: user.email,
        sender_name: user.full_name || 'Utilisateur',
        recipient_email: vendorEmail,
        content: inputValue,
        is_read: false,
      });

      setMessages(prev => [...prev, {
        sender_email: user.email,
        sender_name: user.full_name,
        content: inputValue,
        created_date: new Date().toISOString(),
      }]);
      setInputValue('');
    } catch (error) {
      console.error('Erreur envoi message:', error);
    }
    setSendingMessage(false);
  };

  if (!isOpen) return null;

  if (!chatAccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold">Chat déverrouillé</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 text-center text-slate-500">
            <p className="text-sm">Le chat est déverrouillé après votre premier contact payant.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full h-96 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-800">{vendorName}</h2>
            <p className="text-sm text-slate-500">{itemName}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-sm">Aucun message. Commencez la conversation!</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender_email === user?.email ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2.5 rounded-xl ${
                    msg.sender_email === user?.email
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  <p className="text-sm break-words">{msg.content}</p>
                  <p className="text-xs mt-1 opacity-70">
                    {new Date(msg.created_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="flex gap-2 p-6 border-t border-slate-200">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Votre message..."
            disabled={sendingMessage}
            className="flex-1 px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400 text-sm disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={sendingMessage || !inputValue.trim()}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}