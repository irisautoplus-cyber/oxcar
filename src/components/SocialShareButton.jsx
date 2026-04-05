import { Share2, Facebook, MessageCircle, Linkedin, Twitter } from 'lucide-react';
import { useState } from 'react';

export default function SocialShareButton({ text, hashtags = '#OXCAR #Marketplace' }) {
  const [expanded, setExpanded] = useState(false);

  const shareUrls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(text)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + hashtags)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text + ' ' + hashtags)}&url=${encodeURIComponent(window.location.href)}`
  };

  const socials = [
    { icon: Facebook, label: 'Facebook', color: 'text-blue-600', url: shareUrls.facebook },
    { icon: MessageCircle, label: 'WhatsApp', color: 'text-green-600', url: shareUrls.whatsapp },
    { icon: Linkedin, label: 'LinkedIn', color: 'text-blue-700', url: shareUrls.linkedin },
    { icon: Twitter, label: 'Twitter', color: 'text-sky-500', url: shareUrls.twitter }
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:shadow-lg transition-all text-sm font-semibold"
      >
        <Share2 className="w-4 h-4" />
        Partager
      </button>

      {expanded && (
        <div className="absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-2xl border border-slate-200 p-2 flex gap-1 z-50 animate-in fade-in slide-in-from-bottom-2">
          {socials.map(({ icon: Icon, label, url }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={label}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Icon className="w-5 h-5 text-slate-600" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}