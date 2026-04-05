import { useState } from 'react';
import { X, CreditCard, Bitcoin, Coins, Loader2, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';

const METHODS = [
  { id: 'stripe', label: 'Carte bancaire', sub: 'Visa, Mastercard', icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50', available: true },
  { id: 'wallet', label: 'Wallet crédits', sub: 'Payer avec vos crédits', icon: Coins, color: 'text-yellow-600', bg: 'bg-yellow-50', available: true },
  { id: 'genius', label: 'GeniusPay CI', sub: 'Mobile Money Côte d\'Ivoire', icon: Smartphone, color: 'text-green-600', bg: 'bg-green-50', available: true },
  { id: 'googlepay', label: 'Google Pay', sub: 'Paiement rapide', emoji: '🟢', available: false },
  { id: 'paypal', label: 'PayPal', sub: 'Compte PayPal', emoji: '🅿️', available: false },
  { id: 'btc', label: 'Bitcoin', sub: 'Crypto BTC', icon: Bitcoin, color: 'text-orange-500', bg: 'bg-orange-50', available: false },
];

export default function PaymentMethodModal({ onClose, onConfirm, loading, title = 'Choisir un moyen de paiement' }) {
  const [selected, setSelected] = useState('stripe');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-bold text-slate-800">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-2">
          {METHODS.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                disabled={!m.available}
                onClick={() => m.available && setSelected(m.id)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all text-left
                  ${!m.available ? 'opacity-40 cursor-not-allowed border-slate-100 bg-slate-50' :
                    selected === m.id ? 'border-orange-400 bg-orange-50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${m.available ? (m.bg || 'bg-slate-100') : 'bg-slate-100'}`}>
                  {Icon ? <Icon className={`w-5 h-5 ${m.color}`} /> : <span className="text-xl">{m.emoji}</span>}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-slate-800">{m.label}</p>
                  <p className="text-xs text-slate-500">{m.sub}</p>
                </div>
                {!m.available && <span className="text-xs bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full">Bientôt</span>}
                {m.available && selected === m.id && <div className="w-4 h-4 rounded-full bg-orange-500 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="px-5 pb-5">
          <Button
            onClick={() => onConfirm(selected)}
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 font-semibold"
          >
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Redirection...</> : 'Continuer'}
          </Button>
          <p className="text-center text-xs text-slate-400 mt-2">🔒 Paiement sécurisé</p>
        </div>
      </div>
    </div>
  );
}