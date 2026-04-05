import { Zap, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CreditPackCard({ pack, onBuy, loading }) {
  const totalCredits = pack.credits + (pack.bonus_credits || 0);
  const hasBonus = pack.bonus_credits > 0;

  return (
    <div className={`relative bg-white rounded-2xl border-2 p-5 flex flex-col gap-3 transition-all hover:shadow-lg ${
      pack.is_popular ? 'border-orange-400 shadow-md' : 'border-slate-200'
    }`}>
      {pack.is_popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
          <Star className="w-3 h-3" /> Populaire
        </div>
      )}
      <div>
        <h3 className="font-bold text-slate-800 text-lg">{pack.name}</h3>
        {pack.description && <p className="text-slate-500 text-xs mt-0.5">{pack.description}</p>}
      </div>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-black text-slate-900">{pack.credits}</span>
        <span className="text-slate-500 text-sm mb-1">crédits</span>
        {hasBonus && (
          <span className="text-green-600 text-sm font-bold mb-1">+{pack.bonus_credits} bonus</span>
        )}
      </div>
      {hasBonus && (
        <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 text-xs text-green-700 font-medium">
          🎁 Total = {totalCredits} crédits
        </div>
      )}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
        <span className="text-xl font-bold text-orange-600">{pack.price_fcfa.toLocaleString('fr-FR')} FCFA</span>
        <Button
          onClick={() => onBuy(pack)}
          disabled={loading}
          size="sm"
          className={`${pack.is_popular ? 'bg-orange-500 hover:bg-orange-600' : 'bg-slate-800 hover:bg-slate-700'} text-white`}
        >
          <Zap className="w-4 h-4 mr-1" />
          Acheter
        </Button>
      </div>
    </div>
  );
}