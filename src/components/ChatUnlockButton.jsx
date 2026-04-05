import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { MessageCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import PaidChatModal from './PaidChatModal';

export default function ChatUnlockButton({ vendorEmail, vendorName, user, itemType, itemId, itemName }) {
  const [showChat, setShowChat] = useState(false);

  const { data: chatAccess } = useQuery({
    queryKey: ['chatAccess', user?.email, vendorEmail, itemId],
    queryFn: () => user ? base44.entities.ChatAccess.filter({
      user_email: user.email,
      vendor_email: vendorEmail,
      item_id: itemId
    }).then(results => results?.[0]) : null,
    enabled: !!user,
  });

  if (!user || !chatAccess) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setShowChat(true)}
        className="mt-2 w-full flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 text-sm font-medium py-2 rounded-lg transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        Chat Temps Réel
      </button>
      <PaidChatModal
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        vendorEmail={vendorEmail}
        vendorName={vendorName}
        user={user}
        itemType={itemType}
        itemId={itemId}
        itemName={itemName}
      />
    </>
  );
}