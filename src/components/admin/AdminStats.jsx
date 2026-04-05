import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, ShoppingBag, TrendingUp, Zap, DollarSign, RefreshCw } from 'lucide-react';

const REFETCH = { refetchInterval: 30000, staleTime: 20000 };

export default function AdminStats() {
  const { data: users = [], dataUpdatedAt: usersUpdated } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.asServiceRole.entities.User.list('-created_date', 100),
    ...REFETCH
  });

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => base44.asServiceRole.entities.Product.list('-created_date', 1000),
    ...REFETCH
  });

  const { data: services = [] } = useQuery({
    queryKey: ['admin-services'],
    queryFn: () => base44.asServiceRole.entities.Service.list('-created_date', 1000),
    ...REFETCH
  });

  const { data: flashSales = [] } = useQuery({
    queryKey: ['admin-flash-sales'],
    queryFn: () => base44.asServiceRole.entities.FlashSale.list('-created_date', 1000),
    ...REFETCH
  });

  const { data: opportunities = [] } = useQuery({
    queryKey: ['admin-opportunities'],
    queryFn: () => base44.asServiceRole.entities.Opportunity.list('-created_date', 1000),
    ...REFETCH
  });

  const { data: wallets = [] } = useQuery({
    queryKey: ['admin-wallets'],
    queryFn: () => base44.asServiceRole.entities.Wallet.list('-created_date', 1000),
    ...REFETCH
  });

  const totalBalance = wallets.reduce((sum, w) => sum + (w.balance || 0), 0);
  const totalEarned = wallets.reduce((sum, w) => sum + (w.total_earned || 0), 0);

  const stats = [
    {
      label: 'Utilisateurs',
      value: users.length,
      icon: Users,
      color: 'blue',
      bg: 'bg-blue-50',
    },
    {
      label: 'Produits',
      value: products.length,
      icon: ShoppingBag,
      color: 'purple',
      bg: 'bg-purple-50',
    },
    {
      label: 'Services',
      value: services.length,
      icon: Zap,
      color: 'orange',
      bg: 'bg-orange-50',
    },
    {
      label: 'Opportunités',
      value: opportunities.length,
      icon: TrendingUp,
      color: 'green',
      bg: 'bg-green-50',
    },
    {
      label: 'Ventes Flash',
      value: flashSales.length,
      icon: Zap,
      color: 'red',
      bg: 'bg-red-50',
    },
    {
      label: 'Solde Wallets',
      value: `${(totalBalance / 1000000).toFixed(1)}M FCFA`,
      icon: DollarSign,
      color: 'emerald',
      bg: 'bg-emerald-50',
    },
  ];

  const colorMap = {
    blue: 'text-blue-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600',
    green: 'text-green-600',
    red: 'text-red-600',
    emerald: 'text-emerald-600',
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
        <RefreshCw className="w-3 h-3 animate-pulse text-green-500" />
        <span>Mise à jour automatique toutes les 30s — dernière : {usersUpdated ? new Date(usersUpdated).toLocaleTimeString('fr-FR') : '...'}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={`${stat.bg} rounded-xl border border-transparent p-6`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-600 font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                </div>
                <Icon className={`w-8 h-8 ${colorMap[stat.color]} opacity-50`} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Métriques Financières</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-xs text-slate-600 font-semibold mb-1">Solde Total</p>
            <p className="text-2xl font-bold text-blue-700">{(totalBalance / 1000000).toFixed(1)}M</p>
            <p className="text-xs text-slate-500 mt-1">FCFA</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-xs text-slate-600 font-semibold mb-1">Total Gagné</p>
            <p className="text-2xl font-bold text-green-700">{(totalEarned / 1000000).toFixed(1)}M</p>
            <p className="text-xs text-slate-500 mt-1">FCFA</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <p className="text-xs text-slate-600 font-semibold mb-1">Portefeuilles Actifs</p>
            <p className="text-2xl font-bold text-orange-700">{wallets.filter(w => w.balance > 0).length}</p>
            <p className="text-xs text-slate-500 mt-1">utilisateurs</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-xs text-slate-600 font-semibold mb-1">Transactions Avg</p>
            <p className="text-2xl font-bold text-purple-700">
              {wallets.length > 0 ? ((totalEarned / wallets.length) / 1000).toFixed(0) + 'K' : '0'}
            </p>
            <p className="text-xs text-slate-500 mt-1">FCFA</p>
          </div>
        </div>
      </div>
    </div>
  );
}