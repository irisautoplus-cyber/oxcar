import { TrendingUp, Package, Eye, DollarSign, Truck, CheckCircle2 } from 'lucide-react';

export default function AnalyticsCards({ 
  totalProducts, 
  activeProducts, 
  totalViews, 
  totalRevenue, 
  deliveriesCompleted,
  totalDeliveries 
}) {
  const cards = [
    {
      label: 'Produits publiés',
      value: totalProducts,
      subtext: `${activeProducts} actifs`,
      icon: Package,
      bg: 'bg-blue-50',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-200',
    },
    {
      label: 'Vues totales',
      value: totalViews.toLocaleString('fr-FR'),
      subtext: 'Cette année',
      icon: Eye,
      bg: 'bg-purple-50',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-200',
    },
    {
      label: 'Revenus générés',
      value: `${(totalRevenue / 1000).toFixed(1)}k`,
      subtext: 'FCFA',
      icon: DollarSign,
      bg: 'bg-green-50',
      textColor: 'text-green-600',
      borderColor: 'border-green-200',
    },
    {
      label: 'Livraisons',
      value: deliveriesCompleted,
      subtext: `sur ${totalDeliveries}`,
      icon: CheckCircle2,
      bg: 'bg-orange-50',
      textColor: 'text-orange-600',
      borderColor: 'border-orange-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div key={idx} className={`${card.bg} border-2 ${card.borderColor} rounded-2xl p-5 shadow-lg`}>
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-700">{card.label}</h3>
              <Icon className={`w-5 h-5 ${card.textColor}`} />
            </div>
            <div className="space-y-1">
              <p className={`text-3xl font-black ${card.textColor}`}>{card.value}</p>
              <p className="text-xs text-slate-500">{card.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}