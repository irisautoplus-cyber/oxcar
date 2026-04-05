import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Check, Zap, BarChart3, Brain, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PLANS = [
  {
    name: 'Starter',
    price: 29,
    priceId: 'price_1TD4s467IKb5AjUr3V6ER8P5',
    icon: BarChart3,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    description: 'Idéal pour démarrer avec les analytics',
    features: [
      'Tableaux de bord essentiels',
      'Statistiques de ventes & visites',
      '30 jours d\'historique',
      'Rapports hebdomadaires par email',
      'Support par email',
    ],
  },
  {
    name: 'Pro',
    price: 99,
    priceId: 'price_1TD4s467IKb5AjUrmVP7yQTl',
    icon: Zap,
    color: 'text-orange-500',
    bg: 'bg-orange-50',
    border: 'border-orange-400',
    description: 'Pour les vendeurs et prestataires actifs',
    popular: true,
    features: [
      'Tout Starter +',
      'Analyses avancées & entonnoirs',
      '1 an d\'historique complet',
      'Export CSV / Excel',
      'Rapports personnalisés',
      'Alertes en temps réel',
      'Support prioritaire',
    ],
  },
  {
    name: 'Enterprise',
    price: 299,
    priceId: 'price_1TD4s467IKb5AjUrgmIxvazl',
    icon: Brain,
    color: 'text-purple-500',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    description: 'Pour les grandes entreprises & équipes',
    features: [
      'Tout Pro +',
      'IA prédictive & recommandations',
      'Historique illimité',
      'Accès API complet',
      'Tableau de bord multi-comptes',
      'Gestionnaire de compte dédié',
      'SLA 99.9% garanti',
    ],
  },
];

export default function AnalyticsPricing() {
  const [loading, setLoading] = useState(null);
  const [user, setUser] = useState(null);
  const success = new URLSearchParams(window.location.search).get('success');

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const handleSubscribe = async (plan) => {
    if (window.self !== window.top) {
      alert('Le paiement fonctionne uniquement depuis l\'application publiée.');
      return;
    }
    if (!user) {
      base44.auth.redirectToLogin(window.location.pathname);
      return;
    }
    setLoading(plan.priceId);
    const res = await base44.functions.invoke('stripeAnalyticsCheckout', { price_id: plan.priceId });
    if (res.data?.url) {
      window.location.href = res.data.url;
    } else {
      alert('Erreur lors du paiement. Veuillez réessayer.');
    }
    setLoading(null);
  };

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      {success && (
        <div className="mb-8 bg-green-50 border border-green-200 rounded-xl p-4 text-center text-green-700 font-semibold">
          ✅ Abonnement activé avec succès ! Bienvenue dans Analytics avancées.
        </div>
      )}

      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
          <Star className="w-4 h-4" /> Analytics Avancées
        </div>
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3">
          Choisissez votre plan
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          Débloquez des insights puissants pour faire croître votre activité sur OXCAR. Annulez à tout moment.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          return (
            <div
              key={plan.name}
              className={`relative bg-white rounded-2xl border-2 ${plan.border} p-6 flex flex-col shadow-sm hover:shadow-lg transition-shadow ${plan.popular ? 'scale-105' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-xs font-bold px-4 py-1.5 rounded-full">
                  ⭐ Plus populaire
                </div>
              )}

              <div className={`w-12 h-12 ${plan.bg} rounded-xl flex items-center justify-center mb-4`}>
                <Icon className={`w-6 h-6 ${plan.color}`} />
              </div>

              <h2 className="text-xl font-bold text-slate-800 mb-1">{plan.name}</h2>
              <p className="text-sm text-slate-500 mb-4">{plan.description}</p>

              <div className="mb-6">
                <span className="text-4xl font-extrabold text-slate-900">${plan.price}</span>
                <span className="text-slate-400 text-sm">/mois</span>
              </div>

              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => handleSubscribe(plan)}
                disabled={loading === plan.priceId}
                className={`w-full font-semibold ${plan.popular ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}
              >
                {loading === plan.priceId ? 'Redirection...' : `Choisir ${plan.name}`}
              </Button>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-slate-400 mt-8">
        Paiement sécurisé par Stripe · Sans engagement · Annulation facile
      </p>
    </div>
  );
}