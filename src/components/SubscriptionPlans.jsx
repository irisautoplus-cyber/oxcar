import { Check, Zap, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const vendorPlans = [
  {
    id: 'monthly',
    name: 'Plan Mensuel',
    type: 'monthly',
    price: 10000,
    tokens: 100,
    duration: '30 jours',
    features: [
      '📞 Publications illimitées',
      '⭐ Profil vendeur en vedette',
      'Renouvellement automatique',
      'Support prioritaire',
    ],
    popular: true,
    category: 'vendeur',
  },
  {
    id: 'annual',
    name: 'Plan Annuel',
    type: 'annual',
    price: 100000,
    tokens: 1500,
    duration: '365 jours',
    features: [
      '📞 Publications illimitées',
      '⭐ Profil vendeur en vedette',
      'Économies: 2 mois gratuits',
      'Support prioritaire',
      'Statistiques avancées',
    ],
    popular: false,
    category: 'vendeur',
  },
  {
    id: 'payg',
    name: 'À l\'unité',
    type: 'payg',
    price: null,
    tokens: null,
    duration: 'Sans limite',
    features: [
      'Acheter des tokens à la demande',
      'Flexibilité totale',
      'Pas de renouvellement auto',
      'Parfait pour débuter',
    ],
    popular: false,
    category: 'vendeur',
  },
];

const driverPlans = [
  {
    id: 'driver_eco',
    name: 'Pack Éco 🌱',
    type: 'driver_eco',
    price: 5000,
    tokens: 50,
    duration: '30 jours',
    features: [
      '🚗 Véhicules économiques',
      'Courses courtes (<10km)',
      '💰 Tarif compétitif',
      'Support standard',
    ],
    popular: false,
    category: 'chauffeur',
  },
  {
    id: 'driver_comfort',
    name: 'Pack Confort 🛋️',
    type: 'driver_comfort',
    price: 12500,
    tokens: 125,
    duration: '30 jours',
    features: [
      '🚗 Véhicules confortables',
      'Courses illimitées',
      '⭐ Profil chauffeur premium',
      '💬 Chat prioritaire',
      'Support 24/7',
    ],
    popular: true,
    category: 'chauffeur',
  },
  {
    id: 'driver_premium',
    name: 'Pack Premium 👑',
    type: 'driver_premium',
    price: 25000,
    tokens: 250,
    duration: '30 jours',
    features: [
      '🚙 Véhicules haut de gamme',
      'Courses illimitées',
      '⭐ Profil en vedette',
      '💬 Support VIP 24/7',
      '📊 Analytiques avancées',
      '🎯 Bonus de revenus +10%',
    ],
    popular: false,
    category: 'chauffeur',
  },
];

export default function SubscriptionPlans({ onSelect, currentSubscription, isLoading, selectedPlan, userType = 'vendeur' }) {
  const plans = userType === 'chauffeur' ? driverPlans : vendorPlans;
  const pageTitle = userType === 'chauffeur' ? 'Forfaits pour Chauffeurs' : 'Forfaits pour Vendeurs';
  const pageSubtitle = userType === 'chauffeur' ? 'Choisissez selon le confort de votre véhicule' : 'Choisissez le forfait adapté à votre activité';

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">{pageTitle}</h2>
        <p className="text-slate-600">{pageSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map(plan => (
          <div
            key={plan.id}
            className={`rounded-2xl overflow-hidden transition-all ${
              plan.popular
                ? 'ring-2 ring-orange-500 shadow-lg scale-105'
                : 'border border-slate-200 shadow'
            }`}
          >
            {plan.popular && (
              <div className="bg-orange-500 text-white text-xs font-bold px-4 py-1.5 text-center">
                ⭐ PLUS POPULAIRE
              </div>
            )}

            <div className="p-6 bg-white">
              <h3 className="text-xl font-bold text-slate-800 mb-1">{plan.name}</h3>
              <p className="text-slate-500 text-sm mb-4">{plan.duration}</p>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-slate-800">
                    {plan.price ? plan.price.toLocaleString('fr-FR') : 'Sur demande'}
                  </span>
                  {plan.price && <span className="text-slate-600">FCFA</span>}
                </div>
                <p className="text-sm text-orange-600 font-semibold mt-2">
                  {plan.tokens ? `${plan.tokens} tokens` : 'Tokens flexibles'}
                </p>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => onSelect(plan)}
                disabled={currentSubscription?.subscription_type === plan.type || isLoading}
                className={`w-full ${
                  plan.popular
                    ? 'bg-orange-500 hover:bg-orange-600'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                }`}
              >
                {currentSubscription?.subscription_type === plan.type ? (
                  '✓ Actuel'
                ) : isLoading && selectedPlan === plan.id ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Paiement...</>
                ) : (
                  'Choisir'
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className={`rounded-xl p-4 text-sm ${
        userType === 'chauffeur'
          ? 'bg-blue-50 border border-blue-200 text-blue-700'
          : 'bg-blue-50 border border-blue-200 text-blue-700'
      }`}>
        {userType === 'chauffeur' ? (
          <>💡 <strong>Choisissez selon votre véhicule</strong> — Éco pour petites courses, Confort pour liberté totale, Premium pour revenus maximisés.</>
        ) : (
          <>💡 <strong>Les tokens se consomment par action</strong> — Plus vous publiez de produits/services, plus vous consommez de tokens.</>
        )}
      </div>
    </div>
  );
}