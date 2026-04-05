import { useState, useEffect } from 'react';
import { Zap, X, TrendingUp, ShoppingBag, Lightbulb } from 'lucide-react';

export default function AINotificationBanner({ type = 'flash', count = 0, onDismiss }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (count > 0) setIsVisible(true);
  }, [count]);

  if (!isVisible || count === 0) return null;

  const configs = {
    flash: {
      icon: Zap,
      color: 'from-orange-500 to-red-500',
      bg: 'bg-orange-50 border-orange-200',
      title: '⚡ Nouvelles ventes flash!',
      message: `${count} vente${count > 1 ? 's' : ''} flash vient${count > 1 ? 'nent' : ''} d'apparaître!`,
      emoji: '🔥'
    },
    product: {
      icon: ShoppingBag,
      color: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-50 border-blue-200',
      title: '🛍️ Nouveaux produits!',
      message: `${count} nouveau${count > 1 ? 'x produit' : ' produit'} ${count > 1 ? 's' : ''} ajout${count > 1 ? 'és' : 'é'}!`,
      emoji: '📦'
    },
    opportunity: {
      icon: Lightbulb,
      color: 'from-green-500 to-emerald-500',
      bg: 'bg-green-50 border-green-200',
      title: '💡 Nouvelles opportunités!',
      message: `${count} opportunit${count > 1 ? 'és' : 'é'} intéressante${count > 1 ? 's' : ''} pour vous!`,
      emoji: '🚀'
    }
  };

  const config = configs[type] || configs.flash;
  const Icon = config.icon;

  return (
    <div className={`${config.bg} border rounded-xl p-4 mb-6 flex items-start gap-3 animate-slide-in`}>
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center shrink-0`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      
      <div className="flex-1">
        <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
          {config.title}
          <span className="text-lg animate-bounce">{config.emoji}</span>
        </p>
        <p className="text-xs text-slate-600 mt-1">{config.message}</p>
      </div>

      <button
        onClick={() => {
          setIsVisible(false);
          onDismiss?.();
        }}
        className="text-slate-400 hover:text-slate-600 transition-colors shrink-0 mt-0.5"
      >
        <X className="w-4 h-4" />
      </button>

      <style>{`
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}