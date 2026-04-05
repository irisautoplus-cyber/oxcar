import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Send, Phone, MessageCircle, X } from 'lucide-react';

export default function TransportChat({ taxiRequestId, clientName, clientPhone, driverName, driverPhone, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userType] = useState('client'); // ou 'driver' selon l'authentification

  useEffect(() => {
    const loadMessages = async () => {
      const msgs = await base44.entities.Message.filter({ taxi_request_id: taxiRequestId }, '-created_date', 100);
      setMessages(msgs);
    };
    loadMessages();

    const unsubscribe = base44.entities.Message.subscribe((event) => {
      if (event.data?.taxi_request_id === taxiRequestId) {
        if (event.type === 'create') {
          setMessages(prev => [event.data, ...prev]);
        }
      }
    });

    return unsubscribe;
  }, [taxiRequestId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    await base44.entities.Message.create({
      taxi_request_id: taxiRequestId,
      sender_type: userType,
      sender_name: userType === 'client' ? clientName : driverName,
      sender_phone: userType === 'client' ? clientPhone : driverPhone,
      content: input,
    });
    setInput('');
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full flex flex-col h-[80vh] sm:h-auto sm:max-h-[600px]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <p className="font-bold text-lg">OptiRide Chat</p>
            <p className="text-xs text-white/80">{userType === 'client' ? 'Avec le chauffeur' : 'Avec le client'}</p>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {messages.length === 0 ? (
            <div className="text-center text-slate-500 py-8">
              <MessageCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm">Aucun message pour le moment</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender_type === userType ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs px-3 py-2 rounded-2xl ${
                  msg.sender_type === userType
                    ? 'bg-orange-500 text-white rounded-br-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                }`}>
                  <p className="text-xs font-semibold opacity-75 mb-0.5">{msg.sender_name}</p>
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.sender_type === userType ? 'text-white/60' : 'text-slate-400'}`}>
                    {new Date(msg.created_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick call buttons */}
        <div className="px-4 py-3 border-t border-slate-200 flex gap-2">
          <a
            href={`tel:${userType === 'client' ? driverPhone : clientPhone}`}
            className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl font-semibold text-sm transition-colors"
          >
            <Phone className="w-4 h-4" />
            Appeler
          </a>
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-white rounded-b-2xl flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Votre message..."
            className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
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