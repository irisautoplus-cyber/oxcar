import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Zap, TrendingUp, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SubscriptionPlans from '../components/SubscriptionPlans';
import PaymentModal from '../components/PaymentModal';

export default function Subscriptions() {
  const [user, setUser] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [walletError, setWalletError] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: currentSubscription, refetch: refetchSub } = useQuery({
    queryKey: ['user-subscription', user?.email],
    queryFn: () => user ? base44.entities.UserSubscription.filter({ user_email: user.email }).then(s => s?.[0]) : null,
    enabled: !!user,
  });

  const { data: wallet } = useQuery({
    queryKey: ['wallet', user?.email],
    queryFn: () => user ? base44.entities.Wallet.filter({ user_email: user.email }).then(w => w?.[0]) : null,
    enabled: !!user,
  });

  const { data: tokenTransactions = [] } = useQuery({
    queryKey: ['token-transactions', user?.email],
    queryFn: () => user ? base44.entities.TokenTransaction.filter({ user_email: user.email }, '-created_date', 10) : [],
    enabled: !!user,
  });

  const handleSelectPlan = (plan) => {
    setPendingPlan(plan);
    setShowPaymentModal(true);
  };

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }



  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-2 flex items-center gap-2">
        <Zap className="w-8 h-8 text-orange-500" /> Forfaits pour Vendeurs
      </h1>
      <p className="text-slate-600 mb-8">Choisissez le forfait adapté à votre activité.</p>

      {/* Wallet balance */}
      {wallet && (
        <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-3 mb-4">
          <Coins className="w-5 h-5 text-yellow-500 shrink-0" />
          <span className="text-sm text-yellow-800">Solde Wallet : <strong>{wallet.balance?.toLocaleString('fr-FR')} crédits</strong> disponibles pour payer un abonnement</span>
        </div>
      )}

      {walletError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-3 mb-4 text-sm text-red-700">
          ❌ {walletError}
        </div>
      )}

      {/* Current subscription info */}
      {currentSubscription && (
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-orange-600 font-semibold mb-1">Forfait Actif</p>
              <p className="text-2xl font-bold text-slate-800 capitalize">{currentSubscription.subscription_type}</p>
            </div>
            <div>
              <p className="text-sm text-orange-600 font-semibold mb-1">Solde de Tokens</p>
              <p className="text-2xl font-bold text-slate-800">{currentSubscription.tokens_balance}</p>
            </div>
            <div>
              <p className="text-sm text-orange-600 font-semibold mb-1">Expire le</p>
              <p className="text-2xl font-bold text-slate-800">
                {new Date(currentSubscription.end_date).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Plans selection */}
      <div className="mb-12">
        <SubscriptionPlans
          onSelect={handleSelectPlan}
          currentSubscription={currentSubscription}
          isLoading={loading}
          selectedPlan={selectedPlan}
        />
      </div>

      {showPaymentModal && pendingPlan && (
        <PaymentModal
          title={`Souscrire — ${pendingPlan.name} (${pendingPlan.price?.toLocaleString('fr-FR')} FCFA)`}
          amount={pendingPlan.price}
          description={`Abonnement ${pendingPlan.type} - ${pendingPlan.name}`}
          type="subscription"
          subscriptionId={pendingPlan.id}
          onClose={() => {
            setShowPaymentModal(false);
            setPendingPlan(null);
          }}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['user-subscription', user.email] });
            setShowPaymentModal(false);
            setPendingPlan(null);
          }}
        />
      )}

      {/* Token transactions history */}
      {tokenTransactions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" /> Historique des Tokens
          </h2>
          <div className="space-y-3">
            {tokenTransactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div>
                  <p className="font-semibold text-slate-800">{tx.action_type}</p>
                  <p className="text-xs text-slate-500">{new Date(tx.created_date).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-600">-{tx.tokens_deducted}</p>
                  <p className="text-sm text-slate-600">Solde: {tx.remaining_balance}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


    </div>
  );
}