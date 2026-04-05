import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Share2, Copy, CheckCircle, Facebook, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export default function ShareToSocialModal({ item, type = 'listing', onClose }) {
  const [copied, setCopied] = useState(false);

  const { data: groups = [] } = useQuery({
    queryKey: ['social-groups'],
    queryFn: () => base44.entities.SocialGroup.filter({ is_active: true })
  });

  const shareText = `🔥 ${item.name || item.title}\n\n${item.description || ''}\n\n💰 ${item.price ? item.price + ' FCFA' : item.budget ? item.budget + ' FCFA' : ''}\n\n👉 Découvrez sur OXCAR`;

  const handleShareToWhatsApp = (groupUrl) => {
    const encodedText = encodeURIComponent(shareText);
    window.open(`https://wa.me/?text=${encodedText}`, '_blank');
  };

  const handleShareToFacebook = (groupUrl) => {
    const url = window.location.href;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(shareText)}`, '_blank');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const facebookGroups = groups.filter(g => g.platform === 'facebook');
  const whatsappGroups = groups.filter(g => g.platform === 'whatsapp');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4"
        >
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Share2 className="w-5 h-5" /> Partager
          </h2>

          {/* WhatsApp Groups */}
          {whatsappGroups.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-600 mb-2 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-green-600" /> WhatsApp
              </p>
              <div className="space-y-2">
                {whatsappGroups.map(group => (
                  <Button
                    key={group.id}
                    onClick={() => handleShareToWhatsApp(group.url)}
                    className="w-full bg-green-500 hover:bg-green-600 text-white justify-start"
                  >
                    📱 {group.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Facebook Groups */}
          {facebookGroups.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-600 mb-2 flex items-center gap-2">
                <Facebook className="w-4 h-4 text-blue-600" /> Facebook
              </p>
              <div className="space-y-2">
                {facebookGroups.map(group => (
                  <Button
                    key={group.id}
                    onClick={() => window.open(group.url, '_blank')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white justify-start"
                  >
                    f {group.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Copy Text */}
          <Button
            onClick={handleCopyLink}
            variant="outline"
            className="w-full gap-2"
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4 text-green-600" /> Copié!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copier le texte
              </>
            )}
          </Button>

          <Button
            onClick={onClose}
            variant="outline"
            className="w-full"
          >
            Fermer
          </Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}