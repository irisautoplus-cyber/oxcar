import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart3, Eye, Zap, TrendingUp, Clock, ArrowDownLeft, AlertCircle, Shield, Globe, CheckCircle2, Hourglass, XCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import KYCVerificationModal from '../components/KYCVerificationModal';
import DailyStreakWidget from '../components/DailyStreakWidget';
import SuccessfulTransactions from '../components/SuccessfulTransactions';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [showKYCModal, setShowKYCModal] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  // Tous les hooks doivent être appelés AVANT le early return
  const REFETCH = { refetchInterval: 30000, staleTime: 20000 };

  const { data: currentSubscription } = useQuery({
    queryKey: ['user-subscription', user?.email],
    queryFn: () => user ? base44.entities.UserSubscription.filter({ user_email: user.email }).then((s) => s?.[0]) : null,
    enabled: !!user,
    ...REFETCH
  });

  const { data: userProducts = [] } = useQuery({
    queryKey: ['user-products', user?.email],
    queryFn: () => user ? base44.entities.Product.filter({ seller_name: user.full_name }, '-created_date', 50) : [],
    enabled: !!user,
    ...REFETCH
  });

  const { data: userServices = [] } = useQuery({
    queryKey: ['user-services', user?.email],
    queryFn: () => user ? base44.entities.Service.filter({ provider_name: user.full_name }, '-created_date', 50) : [],
    enabled: !!user,
    ...REFETCH
  });

  const { data: userFlashSales = [] } = useQuery({
    queryKey: ['user-flash-sales', user?.email],
    queryFn: () => user ? base44.entities.FlashSale.filter({ seller_name: user.full_name }, '-created_date', 50) : [],
    enabled: !!user,
    ...REFETCH
  });

  const { data: tokenTransactions = [] } = useQuery({
    queryKey: ['token-transactions', user?.email],
    queryFn: () => user ? base44.entities.TokenTransaction.filter({ user_email: user.email }, '-created_date', 10) : [],
    enabled: !!user,
    ...REFETCH
  });

  const { data: kyc } = useQuery({
    queryKey: ['user-kyc', user?.email],
    queryFn: () => user ? base44.entities.UserKYC.filter({ user_email: user.email }).then((k) => k?.[0]) : null,
    enabled: !!user,
    ...REFETCH
  });

  const { data: driverProfile } = useQuery({
    queryKey: ['driver-profile', user?.email],
    queryFn: () => user ? base44.entities.Driver.filter({ user_email: user.email }).then((d) => d?.[0]) : null,
    enabled: !!user,
    ...REFETCH
  });

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  // Vérifier si l'utilisateur est vendeur (a des produits/services) ou transporteur
  const isVendor = userProducts.length > 0 || userServices.length > 0 || userFlashSales.length > 0;
  const isTransporter = driverProfile !== null;
  const isAuthorized = user.role === 'admin' || isVendor || isTransporter;

  if (!isAuthorized) {
    return (
      <div className="p-6 lg:p-8 max-w-2xl mx-auto">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-xl font-bold text-blue-800 mb-1">Tableau de bord indisponible</h1>
            <p className="text-blue-700">Publiez votre premier produit, service ou enregistrez-vous comme transporteur pour accéder au tableau de bord.</p>
          </div>
        </div>
      </div>);

  }

  // Calcule les statistiques
  const totalAnnonces = userProducts.length + userServices.length + userFlashSales.length;
  const totalViews = userProducts.reduce((sum, p) => sum + (p.views || 0), 0) +
  userServices.reduce((sum, s) => sum + (s.views || 0), 0) +
  userFlashSales.reduce((sum, f) => sum + (f.views || 0), 0);
  const tokensUsed = tokenTransactions.filter((t) => t.status === 'success').reduce((sum, t) => sum + t.tokens_deducted, 0);

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Bienvenue, {user.full_name} 👋</h1>
        <p className="text-slate-300">Gérez votre activité et suivez vos statistiques</p>
      </div>

      {/* Daily Streak */}
      <DailyStreakWidget userEmail={user.email} />

      {/* Transactions réussies */}
      <SuccessfulTransactions />

      {/* KYC Banner */}
      {!kyc?.is_verified &&
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-blue-900 mb-1">Vérification d'identité</h3>
              <p className="text-sm text-blue-700">Vérifiez votre identité pour débloquer toutes les fonctionnalités premium.</p>
            </div>
          </div>
          <button
          onClick={() => setShowKYCModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shrink-0 transition-colors">
          
            Vérifier maintenant
          </button>
        </div>
      }

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Tokens Balance */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Solde Tokens</p>
              <p className="text-3xl font-bold text-slate-800">
                {currentSubscription?.tokens_balance || 0}
              </p>
            </div>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500">
            {currentSubscription ? `Forfait ${currentSubscription.subscription_type}` : 'Sans forfait'}
          </p>
        </div>

        {/* Total Views */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Vues Totales</p>
              <p className="text-3xl font-bold text-slate-800">{totalViews}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500">Sur vos annonces</p>
        </div>

        {/* Total Annonces */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Annonces Actives</p>
              <p className="text-3xl font-bold text-slate-800">{totalAnnonces}</p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500">Produits, services, ventes flash</p>
        </div>

        {/* Tokens Used */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Tokens Utilisés</p>
              <p className="text-3xl font-bold text-slate-800">{tokensUsed}</p>
            </div>
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <ArrowDownLeft className="w-5 h-5 text-red-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500">Depuis votre inscription</p>
        </div>
      </div>

      {/* Breakdown by Type */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Produits</h3>
          <p className="text-2xl font-bold text-blue-600">{userProducts.length}</p>
          <p className="text-xs text-slate-500 mt-2">Produits publiés</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Services</h3>
          <p className="text-2xl font-bold text-purple-600">{userServices.length}</p>
          <p className="text-xs text-slate-500 mt-2">Services proposés</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Ventes Flash</h3>
          <p className="text-2xl font-bold text-orange-600">{userFlashSales.length}</p>
          <p className="text-xs text-slate-500 mt-2">Offres actives</p>
        </div>
      </div>

      {/* Pourquoi les unités sont importantes */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-bold text-blue-800">Pourquoi les unités sont importantes</h2>
        </div>
        <p className="text-sm text-blue-700 leading-relaxed mb-3">
          Vous pouvez envoyer des messages <strong>gratuitement</strong> à tous les partenaires même sans unités.
        </p>
        <p className="text-sm text-blue-700 leading-relaxed mb-3">
          Cependant, si le destinataire ne répond pas, les unités sont nécessaires pour accéder directement à ses coordonnées et ne manquer aucune opportunité commerciale.
        </p>
        <p className="text-sm text-blue-700 leading-relaxed mb-4">
          En gérant vos unités, vous assurez un contact rapide et efficace avec les bons fournisseurs et clients, et participez pleinement au commerce mondial.
        </p>
        <Link to="/wallet" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
          <Zap className="w-4 h-4" /> Gérer mes unités
        </Link>
      </div>

      {/* Statut des annonces */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-orange-500" />
          <h2 className="text-base font-bold text-slate-800">📊 Statut de vos annonces</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-4">
            <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0" />
            <div>
              <p className="text-xs text-green-600 font-medium">Annonces affichées</p>
              <p className="text-2xl font-black text-green-700">{totalAnnonces}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <Hourglass className="w-6 h-6 text-yellow-500 shrink-0" />
            <div>
              <p className="text-xs text-yellow-600 font-medium">En attente</p>
              <p className="text-2xl font-black text-yellow-700">0</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
            <XCircle className="w-6 h-6 text-red-400 shrink-0" />
            <div>
              <p className="text-xs text-red-500 font-medium">Désactivées</p>
              <p className="text-2xl font-black text-red-600">0</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
          <RefreshCw className="w-3 h-3" /> Si certaines de vos annonces ne sont plus visibles, vous pouvez les réactiver en un clic.
        </p>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" /> Activités Récentes
        </h2>
        {tokenTransactions.length > 0 ?
        <div className="space-y-3">
            {tokenTransactions.map((tx) =>
          <div key={tx.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                <div className="flex-1">
                  <p className="font-medium text-slate-800 capitalize">{tx.action_type.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-slate-500">{new Date(tx.created_date).toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${tx.status === 'success' ? 'text-red-600' : 'text-slate-400'}`}>
                    -{tx.tokens_deducted}
                  </p>
                  <p className="text-xs text-slate-600">Solde: {tx.remaining_balance}</p>
                </div>
              </div>
          )}
          </div> :

        <div className="text-center py-8 text-slate-400">
            <p className="font-medium">Aucune activité</p>
            <p className="text-sm mt-1">Vos transactions apparaîtront ici</p>
          </div>
        }
      </div>

      {/* KYC Modal */}
      <KYCVerificationModal
        open={showKYCModal}
        onClose={() => setShowKYCModal(false)}
        onSuccess={() => window.location.reload()} />
      
    </div>);

}