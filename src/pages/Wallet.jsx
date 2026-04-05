import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Coins, ShieldCheck, AlertCircle } from 'lucide-react';
import BalanceCard from '../components/wallet/BalanceCard';
import CreditPackCard from '../components/wallet/CreditPackCard';
import ActionPricingList from '../components/wallet/ActionPricingList';
import CreditHistory from '../components/wallet/CreditHistory';

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [buyingPack, setBuyingPack] = useState(false);
  const [topupMsg, setTopupMsg] = useState(null);
  const queryClient = useQueryClient();
  const location = useLocation();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Détecter retour Stripe
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('topup') === 'success') {
      const credits = params.get('credits');
      setTopupMsg({ type: 'success', text: `✅ Paiement confirmé ! +${credits} crédits ajoutés à votre solde.` });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['credit-transactions'] });
    } else if (params.get('topup') === 'cancelled') {
      setTopupMsg({ type: 'error', text: '❌ Paiement annulé.' });
    }
  }, [location.search]);

  const { data: wallet } = useQuery({
    queryKey: ['wallet', user?.email],
    queryFn: () => base44.entities.Wallet.filter({ user_email: user.email }).then(w => w[0] || null),
    enabled: !!user,
  });

  const { data: creditPacks = [] } = useQuery({
    queryKey: ['credit-packs'],
    queryFn: () => base44.entities.CreditPack.filter({ is_active: true }, 'price_fcfa'),
  });

  const { data: actionPricing = [] } = useQuery({
    queryKey: ['action-pricing'],
    queryFn: () => base44.entities.ActionCost.filter({ is_active: true }),
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['credit-transactions', user?.email],
    queryFn: () => base44.entities.TokenTransaction.filter({ user_email: user.email }, '-created_date', 20),
    enabled: !!user,
  });

  const handleBuyPack = async (pack) => {
    // Vérifier si iframe
    if (window.self !== window.top) {
      alert('Le paiement n\'est disponible que depuis l\'application publiée.');
      return;
    }
    setBuyingPack(pack.id);
    const response = await base44.functions.invoke('initiateCreditTopup', { pack_id: pack.id });
    if (response.data?.payment_url) {
      window.location.href = response.data.payment_url;
    } else {
      alert('Erreur lors de l\'initialisation du paiement.');
    }
    setBuyingPack(false);
  };

  if (!user) {
    return (
      <div className="p-6 text-center text-slate-500">
        <Coins className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>Connectez-vous pour accéder à votre portefeuille</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-black text-slate-900">Mon Portefeuille</h1>
        <div className="flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
          <ShieldCheck className="w-3 h-3" /> Sécurisé
        </div>
      </div>

      {/* Message de statut topup */}
      {topupMsg && (
        <div className={`flex items-center gap-2 p-4 rounded-xl border text-sm font-medium ${
          topupMsg.type === 'success'
            ? 'bg-green-50 border-green-200 text-green-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          {topupMsg.text}
        </div>
      )}

      {/* Solde */}
      <BalanceCard wallet={wallet} onTopup={() => document.getElementById('packs-section')?.scrollIntoView({ behavior: 'smooth' })} />

      {/* Packs */}
      <div id="packs-section">
        <h2 className="text-lg font-bold text-slate-800 mb-3">Recharger des crédits</h2>
        {creditPacks.length === 0 ? (
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 text-center text-slate-400 text-sm">
            Aucun pack disponible pour l'instant.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {creditPacks.map(pack => (
              <CreditPackCard
                key={pack.id}
                pack={pack}
                onBuy={handleBuyPack}
                loading={buyingPack === pack.id}
              />
            ))}
          </div>
        )}
        <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" /> Paiement 100% sécurisé via Stripe. Les crédits sont crédités instantanément.
        </p>
      </div>

      {/* Tarifs des actions */}
      <ActionPricingList actions={actionPricing} />

      {/* Historique */}
      <CreditHistory transactions={transactions} />
    </div>
  );
}