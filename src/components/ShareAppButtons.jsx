import { Share2, Facebook, Twitter, Linkedin, Mail } from 'lucide-react';

export default function ShareAppButtons() {
  const appUrl = window.location.origin;
  const shareText = "Découvrez OXCAR - La marketplace intelligente qui connecte acheteurs, vendeurs et prestataires de services en Afrique! 🚀";

  const shareLinks = [
    {
      name: 'Facebook',
      icon: Facebook,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}&quote=${encodeURIComponent(shareText)}`,
      color: 'hover:text-blue-600'
    },
    {
      name: 'Twitter',
      icon: Twitter,
      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(appUrl)}&text=${encodeURIComponent(shareText)}`,
      color: 'hover:text-blue-400'
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(appUrl)}`,
      color: 'hover:text-blue-700'
    },
    {
      name: 'Email',
      icon: Mail,
      url: `mailto:?subject=${encodeURIComponent('OXCAR - La marketplace intelligente')}&body=${encodeURIComponent(shareText + '\n\n' + appUrl)}`,
      color: 'hover:text-gray-600'
    }
  ];

  const handleShare = (url) => {
    window.open(url, '_blank', 'width=600,height=400');
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-slate-600 flex items-center gap-1">
        <Share2 className="w-4 h-4" />
        Partager
      </span>
      <div className="flex gap-2">
        {shareLinks.map(({ name, icon: Icon, url, color }) => (
          <button
            key={name}
            onClick={() => handleShare(url)}
            title={`Partager sur ${name}`}
            className={`p-2 text-slate-400 transition-colors ${color}`}
          >
            <Icon className="w-5 h-5" />
          </button>
        ))}
      </div>
    </div>
  );
}