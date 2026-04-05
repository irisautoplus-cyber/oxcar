import { Coins, TrendingUp, TrendingDown, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BalanceCard({ wallet, onTopup }) {
  if (!wallet) return (
    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-8 text-white shadow-lg text-center">
      <Coins className="w-12 h-12 mx-auto mb-3 opacity-60" />
      <p className="opacity-80 mb-4">Aucun portefeuille créé</p>
      <Button onClick={onTopup} className="bg-white text-orange-600 hover:bg-orange-50">
        <Plus className="w-4 h-4 mr-1" /> Recharger maintenant
      </Button>
    </div>
  );

  return (
    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-orange-100 text-sm font-medium">Solde disponible</p>
          <h2 className="text-6xl font-black tracking-tight mt-1">{Math.floor(wallet.balance)}</h2>
          <p className="text-orange-200 text-sm mt-1">crédits</p>
        </div>
        <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
          <Coins className="w-7 h-7 text-white" />
        </div>
      </div>
      <div className="flex gap-4 mt-4 pt-4 border-t border-white/20">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-green-300" />
          <span className="text-sm text-orange-100">Gagnés: <strong className="text-white">{Math.floor(wallet.total_earned || 0)}</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <TrendingDown className="w-4 h-4 text-red-300" />
          <span className="text-sm text-orange-100">Dépensés: <strong className="text-white">{Math.floor(wallet.total_spent || 0)}</strong></span>
        </div>
      </div>
      <Button
        onClick={onTopup}
        className="w-full mt-4 bg-white text-orange-600 hover:bg-orange-50 font-bold"
      >
        <Plus className="w-4 h-4 mr-2" /> Recharger des crédits
      </Button>
    </div>
  );
}