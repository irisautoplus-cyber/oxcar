const ADS = [
  {
    emoji: '📱',
    title: 'Mobile Money Simplifié',
    subtitle: 'Envoyez et recevez de l\'argent en 30 secondes',
    cta: 'Essayer gratuitement',
    gradient: 'from-green-500 to-emerald-600',
  },
  {
    emoji: '🚗',
    title: 'OptiRide — Votre taxi en 2 min',
    subtitle: 'Des milliers de chauffeurs disponibles près de chez vous',
    cta: 'Commander maintenant',
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    emoji: '🏪',
    title: 'Ouvrez votre boutique en ligne',
    subtitle: 'Vendez vos produits à toute la Côte d\'Ivoire dès aujourd\'hui',
    cta: 'Créer ma boutique',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    emoji: '💼',
    title: 'Opportunités Business du jour',
    subtitle: 'Partenariats, franchises, investissements — rejoignez le réseau',
    cta: 'Voir les opportunités',
    gradient: 'from-purple-500 to-violet-600',
  },
];

export default function FlashSaleAdBanner({ index = 0 }) {
  const ad = ADS[index % ADS.length];
  return (
    <div className={`col-span-full rounded-2xl bg-gradient-to-r ${ad.gradient} text-white p-5 flex items-center justify-between gap-4`}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shrink-0">
          {ad.emoji}
        </div>
        <div>
          <p className="font-bold text-base">{ad.title}</p>
          <p className="text-white/80 text-sm">{ad.subtitle}</p>
        </div>
      </div>
      <button className="shrink-0 bg-white/20 hover:bg-white/30 transition-colors text-white text-sm font-semibold px-4 py-2 rounded-xl whitespace-nowrap">
        {ad.cta} →
      </button>
    </div>
  );
}