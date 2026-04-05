import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Send, Users, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function RealtimeChat() {
  const { user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [searchUsers, setSearchUsers] = useState('');
  const queryClient = useQueryClient();
  const messagesEndRef = useRef(null);

  // Fetch all users to start conversations
  const { data: allUsers = [] } = useQuery({
    queryKey: ['all-users'],
    queryFn: () => base44.entities.User.list('-created_date', 100),
    enabled: !!user
  });

  // Fetch conversations for current user
  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', user?.email],
    queryFn: () => user ? base44.entities.ChatMessage.filter({ 
      sender_email: user.email 
    }, '-created_date', 500) : [],
    enabled: !!user,
    refetchInterval: 3000
  });

  // Get unique conversation partners
  const uniquePartners = Array.from(
    new Map(
      conversations.map(c => [
        c.recipient_email,
        { email: c.recipient_email, name: c.recipient_name }
      ])
    ).values()
  );

  const filteredPartners = uniquePartners.filter(p =>
    p.name?.toLowerCase().includes(searchUsers.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchUsers.toLowerCase())
  );

  const otherUsers = allUsers
    .filter(u => u.email !== user?.email && !uniquePartners.some(p => p.email === u.email))
    .filter(u =>
      u.full_name?.toLowerCase().includes(searchUsers.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchUsers.toLowerCase())
    );

  // Fetch messages with selected user
  const { data: messages = [] } = useQuery({
    queryKey: ['messages', user?.email, selectedUserId],
    queryFn: async () => {
      if (!selectedUserId || !user) return [];
      const allMessages = await base44.entities.ChatMessage.filter({}, '-created_date', 1000);
      return allMessages.filter(m =>
        (m.sender_email === user.email && m.recipient_email === selectedUserId) ||
        (m.sender_email === selectedUserId && m.recipient_email === user.email)
      );
    },
    enabled: !!selectedUserId && !!user,
    refetchInterval: 2000
  });

  // Send message mutation
  const sendMutation = useMutation({
    mutationFn: async () => {
      // Vérifier si l'utilisateur est bloqué
      const blockStatus = await base44.functions.invoke('checkUserBlocked', { user_email: user.email });
      if (blockStatus.data.is_blocked) {
        throw new Error(`Vous avez été bloqué. Raison: ${blockStatus.data.reason}`);
      }

      const partner = [...filteredPartners, ...otherUsers].find(u => u.email === selectedUserId);
      const messageData = await base44.entities.ChatMessage.create({
        sender_email: user.email,
        sender_name: user.full_name,
        recipient_email: selectedUserId,
        recipient_name: partner?.name || partner?.full_name,
        content: messageText,
        is_read: false
      });

      // Modération asynchrone
      base44.functions.invoke('moderateChatMessage', {
        message_id: messageData.id,
        sender_email: user.email
      });

      setMessageText('');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    },
    onError: (error) => {
      alert(`Erreur: ${error.message}`);
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!user) {
    return (
      <div className="p-6 text-center text-slate-500">
        Veuillez vous connecter pour accéder à la messagerie.
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar - Conversations */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
            <Users className="w-5 h-5" /> Messagerie
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Chercher un utilisateur..."
              value={searchUsers}
              onChange={(e) => setSearchUsers(e.target.value)}
              className="pl-9 text-sm"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto space-y-1 p-3">
          {/* Existing conversations */}
          {filteredPartners.length > 0 && (
            <>
              <p className="text-xs font-semibold text-slate-400 px-3 py-2 uppercase">Conversations</p>
              {filteredPartners.map(partner => (
                <button
                  key={partner.email}
                  onClick={() => setSelectedUserId(partner.email)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                    selectedUserId === partner.email
                      ? 'bg-orange-100 text-orange-900'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <p className="font-medium text-sm">{partner.name}</p>
                  <p className="text-xs text-slate-500">{partner.email}</p>
                </button>
              ))}
            </>
          )}

          {/* Other users to start conversation */}
          {otherUsers.length > 0 && (
            <>
              <p className="text-xs font-semibold text-slate-400 px-3 py-2 uppercase mt-4">Autres utilisateurs</p>
              {otherUsers.map(u => (
                <button
                  key={u.email}
                  onClick={() => setSelectedUserId(u.email)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                    selectedUserId === u.email
                      ? 'bg-orange-100 text-orange-900'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <p className="font-medium text-sm">{u.full_name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </button>
              ))}
            </>
          )}

          {filteredPartners.length === 0 && otherUsers.length === 0 && searchUsers && (
            <p className="text-center text-slate-400 text-sm py-8">Aucun utilisateur trouvé</p>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedUserId ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-200">
              <h3 className="font-bold text-slate-800">
                {[...filteredPartners, ...otherUsers].find(u => u.email === selectedUserId)?.name ||
                 [...filteredPartners, ...otherUsers].find(u => u.email === selectedUserId)?.full_name}
              </h3>
              <p className="text-sm text-slate-500">{selectedUserId}</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="flex items-center justify-center h-full text-slate-400">
                  <p>Aucun message. Commencez la conversation!</p>
                </div>
              )}
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.sender_email === user.email ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-sm px-4 py-2 rounded-lg ${
                      msg.sender_email === user.email
                        ? 'bg-orange-500 text-white'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {new Date(msg.created_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-slate-200">
              <div className="flex gap-2">
                <Input
                  placeholder="Écrivez votre message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && messageText.trim()) {
                      sendMutation.mutate();
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  onClick={() => sendMutation.mutate()}
                  disabled={!messageText.trim() || sendMutation.isPending}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <p>Sélectionnez une conversation pour commencer</p>
          </div>
        )}
      </div>
    </div>
  );
}