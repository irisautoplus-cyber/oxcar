import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { TrendingUp, DollarSign, Calendar, BarChart3 } from 'lucide-react';

export default function Earnings() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: wallet } = useQuery({
    queryKey: ['wallet', user?.email],
    queryFn: () => user ? base44.entities.Wallet.filter({ user_email: user.email }).then(w => w?.[0]) : null,
    enabled: !!user,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions', user?.email],
    queryFn: () => user ? base44.entities.TokenTransaction.filter({ user_email: user.email }, '-created_date', 20) : [],
    enabled: !!user,
  });

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-2">
        <DollarSign className="w-8 h-8 text-green-500" /> Mes Revenus
      </h1>

      {/* Stats Cards */}
      {wallet && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm opacity-90">Solde total</span>
            </div>
            <p className="text-3xl font-black">{Math.floor(wallet.balance)} FCFA</p>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm opacity-90">Total gagné</span>
            </div>
            <p className="text-3xl font-black">{Math.floor(wallet.total_earned)} FCFA</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm opacity-90">Total dépensé</span>
            </div>
            <p className="text-3xl font-black">{Math.floor(wallet.total_spent)} FCFA</p>
          </div>
        </div>
      )}

      {/* Transactions */}
      {transactions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-slate-600" /> Historique des transactions
          </h2>
          <div className="space-y-3">
            {transactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div>
                  <p className="font-semibold text-slate-800 capitalize">{tx.action_type.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-slate-500">{new Date(tx.created_date).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${tx.tokens_deducted > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {tx.tokens_deducted > 0 ? '-' : '+'}{Math.abs(tx.tokens_deducted)}
                  </p>
                  <p className="text-sm text-slate-600">Solde: {tx.remaining_balance}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!wallet && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center">
          <DollarSign className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p className="text-slate-600">Aucune donnée de revenus disponible</p>
        </div>
      )}
    </div>
  );
}