import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const BANNERS = [
  {
    id: 1,
    badge: '🔥 OFFRE LIMITÉE',
    headline: '💰 Gagnez +25% sur vos ventes',
    sub: 'Boostez votre boutique avec nos vendeurs premium',
    stats: ['+3K vendeurs actifs', '✅ 0% frais cachés', '🚀 Paiement 24-48h'],
    cta: 'COMMENCER GRATUITEMENT →',
    to: '/marketplace',
    gradient: 'from-[#1a1a2e] to-[#16213e]',
    accent: '#f97316',
    badge_cls: 'bg-orange-500 text-white',
  },
  {
    id: 2,
    badge: '⏰ Mis à jour il y a 2h',
    headline: '📦 1 000+ opportunités actives',
    sub: 'Partenariats, franchises, investissements en Côte d\'Ivoire',
    stats: ['1000+ actifs', '✅ 0% frais cachés', '🚀 Retrait 24-48h'],
    cta: 'REJOINDRE GRATUITEMENT →',
    to: '/opportunities',
    gradient: 'from-[#0d1b2a] to-[#1b2838]',
    accent: '#22c55e',
    badge_cls: 'bg-green-500 text-white',
  },
  {
    id: 3,
    badge: '🚗 Disponible maintenant',
    headline: '🛵 Transport express à votre prix',
    sub: 'Proposez votre tarif, les chauffeurs acceptent',
    stats: ['200+ chauffeurs', '✅ Pas d\'avance', '⚡ Arrivée < 10 min'],
    cta: 'COMMANDER MAINTENANT →',
    to: '/transport',
    gradient: 'from-[#1c1c1c] to-[#2d2d2d]',
    accent: '#facc15',
    badge_cls: 'bg-yellow-400 text-black',
  },
];

export default function PromoBanners() {
  return (
    <div className="space-y-3">
      {BANNERS.map((b) => (
        <Link
          key={b.id}
          to={b.to}
          className={`block rounded-2xl overflow-hidden bg-gradient-to-r ${b.gradient} hover:scale-[1.01] transition-transform shadow-lg`}
        >
          <div className="px-5 py-4">
            {/* Badge */}
            <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full mb-3 ${b.badge_cls}`}>
              {b.badge}
            </span>

            {/* Headline */}
            <h3 className="text-white font-black text-lg leading-tight mb-1">{b.headline}</h3>
            <p className="text-slate-400 text-sm mb-4">{b.sub}</p>

            {/* Stats row */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 mb-4">
              {b.stats.map((s, i) => (
                <span key={i} className="text-xs text-slate-300 font-medium">
                  {i > 0 && <span className="text-slate-600 mr-4">·</span>}
                  {s}
                </span>
              ))}
            </div>

            {/* CTA */}
            <div
              className="inline-flex items-center gap-2 text-sm font-black px-4 py-2.5 rounded-xl transition-opacity hover:opacity-90"
              style={{ background: b.accent, color: b.accent === '#facc15' ? '#000' : '#fff' }}
            >
              {b.cta}
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}