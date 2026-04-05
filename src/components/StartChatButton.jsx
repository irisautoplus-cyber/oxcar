import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

/**
 * Props:
 * - targetEmail: email du destinataire
 * - targetName: nom du destinataire
 * - contextLabel: ex. "Mission: Livraison", "Opportunité: Partenariat"
 * - className: classes supplémentaires
 */
export default function StartChatButton({ targetEmail, targetName, contextLabel, className = '' }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleStart = async () => {
    if (!targetEmail) return;
    setLoading(true);
    try {
      const user = await base44.auth.me();
      if (!user) { await base44.auth.redirectToLogin(); return; }

      // Chercher une conversation existante entre les deux utilisateurs
      const allConvs = await base44.entities.Conversation.list('-created_date', 200);
      const existing = allConvs.find(c =>
        (c.participant1_email === user.email && c.participant2_email === targetEmail) ||
        (c.participant1_email === targetEmail && c.participant2_email === user.email)
      );

      if (existing) {
        navigate('/messages', { state: { conversationId: existing.id } });
      } else {
        // Créer la conversation
        const newConv = await base44.entities.Conversation.create({
          participant1_email: user.email,
          participant1_name: user.full_name,
          participant2_email: targetEmail,
          participant2_name: targetName || targetEmail,
          last_message: contextLabel ? `Sujet : ${contextLabel}` : '',
          last_message_time: new Date().toISOString(),
          last_message_sender: user.email,
          is_active: true,
        });

        // Message d'ouverture automatique avec le contexte
        if (contextLabel) {
          await base44.entities.ChatMessage.create({
            conversation_id: newConv.id,
            sender_email: user.email,
            sender_name: user.full_name,
            recipient_email: targetEmail,
            content: `Bonjour, je vous contacte au sujet de : ${contextLabel}`,
            is_read: false,
          });
        }

        navigate('/messages', { state: { conversationId: newConv.id } });
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleStart}
      disabled={loading || !targetEmail}
      className={`flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50 ${className}`}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MessageSquare className="w-3.5 h-3.5" />}
      Envoyer un message
    </button>
  );
}