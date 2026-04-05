import { Zap, Check, X, Clock, Star, Crown, Sparkles } from 'lucide-react';

const FEATURES = [
  { icon: '📞', text: 'Vendeurs & prestataires — publications illimitées' },
  { icon: '💼', text: 'Accès toutes les opportunités business' },
  { icon: '🤖', text: 'Suggestions IA personnalisées illimitées' },
  { icon: '⚡', text: 'Ventes flash exclusives -48h avant' },
  { icon: '⭐', text: 'Badge vendeur vérifié' },
];

const PLANS = [
  {
    id: 'week',
    label: 'Hebdomadaire',
    price: '750',
    period: 'FCFA / semaine',
    badge: null,
    gradient: 'from-slate-700 to-slate-900',
  },
  {
    id: 'month',
    label: 'Mensuel',
    price: '2 500',
    period: 'FCFA / mois',
    badge: '🔥 Le plus populaire',
    gradient: 'from-orange-500 to-red-600',
    highlighted: true,
  },
  {
    id: 'year',
    label: 'Annuel',
    price: '20 000',
    period: 'FCFA / an',
    badge: '👑 -33%',
    gradient: 'from-purple-600 to-indigo-700',
  },
];

export default function PremiumModal({ onClose, daysLeft }) {
  const isExpired = daysLeft === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden">
        
        {/* Header gradient */}
        <div className="relative p-6 text-white" style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #7c3aed 50%, #f97316 100%)' }}>
          <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.2)' }}>
              <Crown className="w-7 h-7 text-yellow-300" />
            </div>
            <div>
              {isExpired ? (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-red-300 text-xs font-bold bg-red-500/30 px-2 py-0.5 rounded-full">ESSAI EXPIRÉ</span>
                  </div>
                  <h2 className="text-xl font-bold">Continuez avec Premium</h2>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-3.5 h-3.5 text-yellow-300" />
                    <span className="text-yellow-300 text-xs font-bold">{daysLeft} jour{daysLeft > 1 ? 's' : ''} d'essai restant{daysLeft > 1 ? 's' : ''}</span>
                  </div>
                  <h2 className="text-xl font-bold">Passez à Premium 🚀</h2>
                </>
              )}
              <p className="text-white/70 text-xs mt-0.5">Débloquez tout OptiMarket</p>
            </div>
          </div>

          {/* Stars */}
          <div className="flex items-center gap-1 mt-2">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" />)}
            <span className="text-white/70 text-xs ml-1">4.9/5 · 2 400 utilisateurs</span>
          </div>
        </div>

        <div className="p-5">
          {/* Features */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            {FEATURES.map(f => (
              <div key={f.text} className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 rounded-xl p-2.5">
                <span className="text-base leading-none">{f.icon}</span>
                <span className="leading-tight">{f.text}</span>
              </div>
            ))}
          </div>

          {/* Plans */}
          <div className="space-y-2.5 mb-5">
            {PLANS.map(plan => (
              <button
                key={plan.id}
                className={`w-full rounded-2xl p-3.5 text-left transition-transform hover:scale-[1.02] active:scale-100 relative overflow-hidden ${plan.highlighted ? 'text-white shadow-lg' : 'border-2 border-slate-200 hover:border-orange-300'}`}
                style={plan.highlighted ? { background: `linear-gradient(135deg, #f97316, #dc2626)` } : {}}
              >
                {plan.badge && (
                  <span className={`absolute top-2 right-3 text-xs font-bold px-2 py-0.5 rounded-full ${plan.highlighted ? 'bg-white/25 text-white' : 'bg-purple-100 text-purple-700'}`}>
                    {plan.badge}
                  </span>
                )}
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-2xl font-black ${plan.highlighted ? 'text-white' : 'text-slate-800'}`}>{plan.price}</span>
                  <span className={`text-xs ${plan.highlighted ? 'text-white/80' : 'text-slate-500'}`}>{plan.period}</span>
                </div>
                <div className={`text-xs font-semibold mt-0.5 flex items-center gap-1 ${plan.highlighted ? 'text-white/90' : 'text-slate-600'}`}>
                  <Sparkles className="w-3 h-3" /> {plan.label} — Toutes les fonctionnalités
                </div>
              </button>
            ))}
          </div>

          {/* Trial note */}
          <div className="text-center text-xs text-slate-400 mb-3">
            ✅ 7 jours gratuits · Pas de carte requise · Résiliable à tout moment
          </div>

          <button onClick={onClose} className="w-full text-center text-sm text-slate-400 hover:text-slate-600 transition-colors">
            Continuer avec les fonctionnalités gratuites
          </button>
        </div>
      </div>
    </div>
  );
}