import { useState, useEffect } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MessageSquare, Send, Search, ChevronLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

export default function Messages() {
  const [user, setUser] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();
  const location = useLocation();
  const targetConversationId = location.state?.conversationId;

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  // Fetch conversations
   const { data: conversations = [], isLoading: isLoadingConversations } = useQuery({
     queryKey: ['conversations', user?.email],
     queryFn: async () => {
       if (!user) return [];
       const allConversations = await base44.entities.Conversation.list('-last_message_time', 100);
       return allConversations.filter(
         c => c.participant1_email === user.email || c.participant2_email === user.email
       );
     },
     enabled: !!user,
     refetchInterval: 3000, // Poll every 3 seconds for new messages
   });

   // Auto-select conversation from navigation state
   useEffect(() => {
     if (targetConversationId && conversations.length > 0 && !selectedConversation) {
       const conv = conversations.find(c => c.id === targetConversationId);
       if (conv) setSelectedConversation(conv);
     }
   }, [targetConversationId, conversations]);

   // Fetch paid chat access
   const { data: paidChats = [] } = useQuery({
     queryKey: ['paidChats', user?.email],
     queryFn: async () => {
       if (!user) return [];
       return await base44.entities.ChatAccess.filter({ user_email: user.email, is_active: true }, '-created_date', 50);
     },
     enabled: !!user,
     refetchInterval: 5000,
   });

  // Fetch messages for selected conversation
  const { data: messages = [], isLoading: isLoadingMessages } = useQuery({
    queryKey: ['messages', selectedConversation?.id],
    queryFn: async () => {
      if (!selectedConversation) return [];
      return await base44.entities.ChatMessage.filter(
        { conversation_id: selectedConversation.id },
        '-created_date',
        100
      );
    },
    enabled: !!selectedConversation,
    refetchInterval: 2000, // Poll for new messages
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (text) => {
      if (!selectedConversation || !user) return;
      
      await base44.entities.ChatMessage.create({
        conversation_id: selectedConversation.id,
        sender_email: user.email,
        sender_name: user.full_name,
        recipient_email: selectedConversation.participant1_email === user.email 
          ? selectedConversation.participant2_email 
          : selectedConversation.participant1_email,
        content: text,
        is_read: false,
      });

      // Update conversation last message
      await base44.entities.Conversation.update(selectedConversation.id, {
        last_message: text,
        last_message_time: new Date().toISOString(),
        last_message_sender: user.email,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation?.id] });
      queryClient.invalidateQueries({ queryKey: ['conversations', user?.email] });
      setMessageText('');
    },
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageText.trim()) {
      sendMessageMutation.mutate(messageText);
    }
  };

  const getOtherUser = (conversation) => {
    if (!user) return null;
    return conversation.participant1_email === user.email
      ? { email: conversation.participant2_email, name: conversation.participant2_name }
      : { email: conversation.participant1_email, name: conversation.participant1_name };
  };

  const handleOpenPaidChat = async (chat) => {
    if (!user) return;
    // Chercher conversation existante
    const existing = conversations.find(c =>
      (c.participant1_email === user.email && c.participant2_email === chat.vendor_email) ||
      (c.participant1_email === chat.vendor_email && c.participant2_email === user.email)
    );
    if (existing) {
      setSelectedConversation(existing);
      return;
    }
    // Créer une nouvelle conversation
    const newConv = await base44.entities.Conversation.create({
      participant1_email: user.email,
      participant1_name: user.full_name,
      participant2_email: chat.vendor_email,
      participant2_name: chat.vendor_name,
      last_message: `Sujet : ${chat.item_name}`,
      last_message_time: new Date().toISOString(),
      last_message_sender: user.email,
      is_active: true,
    });
    await base44.entities.ChatMessage.create({
      conversation_id: newConv.id,
      sender_email: user.email,
      sender_name: user.full_name,
      recipient_email: chat.vendor_email,
      content: `Bonjour, je vous contacte au sujet de : ${chat.item_name}`,
      is_read: false,
    });
    queryClient.invalidateQueries({ queryKey: ['conversations', user?.email] });
    setSelectedConversation(newConv);
  };

  const filteredConversations = conversations.filter(c => {
    const otherUser = getOtherUser(c);
    return !searchQuery || otherUser?.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  return (
    <div className="flex h-[calc(100vh-200px)] bg-gray-50">
      {/* Conversations List */}
      <motion.div
        className={`${
          selectedConversation ? 'hidden md:flex' : 'flex'
        } w-full md:w-80 flex-col border-r border-slate-200 bg-white`}
      >
        <div className="p-4 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-orange-500" /> Messages
          </h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Chercher une conversation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
           {/* Paid Chats Section */}
           {paidChats.length > 0 && (
             <div className="p-4 border-b border-blue-200 bg-blue-50">
               <p className="text-xs font-bold text-blue-700 mb-2 uppercase">💬 Chats déverrouillés</p>
               <div className="space-y-1">
                 {paidChats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => handleOpenPaidChat(chat)}
                    className="w-full p-2 rounded-lg text-left text-sm hover:bg-blue-100 transition-colors border border-blue-200"
                  >
                     <p className="font-semibold text-blue-800">{chat.vendor_name}</p>
                     <p className="text-xs text-blue-600 truncate">{chat.item_name}</p>
                   </button>
                 ))}
               </div>
             </div>
           )}

           {isLoadingConversations ? (
             <div className="p-4 text-center text-slate-500">Chargement...</div>
           ) : filteredConversations.length === 0 ? (
             <div className="p-6 text-center text-slate-400">
               <MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
               <p className="font-medium">Aucune conversation</p>
               <p className="text-sm mt-1">Commencez à discuter avec des utilisateurs</p>
             </div>
           ) : (
             <div className="space-y-1 p-2">
               {filteredConversations.map((conversation) => {
                 const otherUser = getOtherUser(conversation);
                 const isActive = selectedConversation?.id === conversation.id;
                 return (
                   <button
                     key={conversation.id}
                     onClick={() => setSelectedConversation(conversation)}
                     className={`w-full p-3 rounded-lg text-left transition-colors ${
                       isActive
                         ? 'bg-orange-100 border border-orange-300'
                         : 'hover:bg-slate-100 border border-transparent'
                     }`}
                   >
                     <p className="font-semibold text-slate-800 text-sm">{otherUser?.name}</p>
                     <p className="text-xs text-slate-500 truncate mt-1">{conversation.last_message}</p>
                     <p className="text-xs text-slate-400 mt-1">
                       {new Date(conversation.last_message_time).toLocaleString('fr-FR')}
                     </p>
                   </button>
                 );
               })}
             </div>
           )}
         </div>
      </motion.div>

      {/* Chat View */}
      <AnimatePresence>
        {selectedConversation && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col bg-white"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 hover:bg-slate-100 rounded-lg"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="font-bold text-slate-800">{getOtherUser(selectedConversation)?.name}</h2>
                  <p className="text-xs text-slate-500">{getOtherUser(selectedConversation)?.email}</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoadingMessages ? (
                <div className="text-center text-slate-500 py-8">Chargement des messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center text-slate-400 py-8">
                  <p>Commencez la conversation</p>
                </div>
              ) : (
                [...messages].reverse().map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.sender_email === user.email ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        message.sender_email === user.email
                          ? 'bg-orange-500 text-white rounded-br-none'
                          : 'bg-slate-200 text-slate-800 rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p className={`text-xs mt-1 ${
                        message.sender_email === user.email ? 'text-orange-100' : 'text-slate-500'
                      }`}>
                        {new Date(message.created_date).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 flex gap-2">
              <input
                type="text"
                placeholder="Écrivez un message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-orange-400"
              />
              <Button
                type="submit"
                disabled={!messageText.trim()}
                className="bg-orange-500 hover:bg-orange-600 gap-2"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!selectedConversation && (
        <div className="hidden md:flex flex-1 items-center justify-center bg-slate-50">
          <div className="text-center text-slate-400">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 text-slate-300" />
            <p className="font-medium">Sélectionnez une conversation</p>
            <p className="text-sm mt-1">pour commencer à échanger</p>
          </div>
        </div>
      )}
    </div>
  );
}