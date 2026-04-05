import { Bike, Car, Star } from 'lucide-react';

const CATEGORIES = [
  {
    id: 'eco',
    label: 'Éco',
    sublabel: 'Le plus abordable',
    icon: Bike,
    color: 'text-green-500',
    bg: 'bg-green-500',
    multiplier: 1,
    eta: '2 min',
    desc: 'Moto · Tricycle',
    badge: null,
  },
  {
    id: 'confort',
    label: 'Confort',
    sublabel: 'Voiture standard',
    icon: Car,
    color: 'text-blue-400',
    bg: 'bg-blue-500',
    multiplier: 1.6,
    eta: '4 min',
    desc: 'Berline · Climatisée',
    badge: 'Populaire',
  },
  {
    id: 'premium',
    label: 'Premium',
    sublabel: 'Haut de gamme',
    icon: Star,
    color: 'text-yellow-400',
    bg: 'bg-yellow-500',
    multiplier: 2.5,
    eta: '6 min',
    desc: 'SUV · VIP',
    badge: 'VIP',
  },
];

export { CATEGORIES };

export default function VehicleCategoryPicker({ selected, onSelect, basePrice }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const price = basePrice ? Math.round(basePrice * cat.multiplier / 100) * 100 : null;
        const isSelected = selected === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`relative flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl border-2 transition-all min-w-[100px]
              ${isSelected
                ? 'border-white bg-white/15 shadow-lg scale-105'
                : 'border-white/10 bg-white/5 hover:border-white/30'}`}
          >
            {cat.badge && (
              <span className={`absolute -top-2 -right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white ${cat.bg}`}>
                {cat.badge}
              </span>
            )}
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSelected ? 'bg-white/20' : 'bg-white/10'}`}>
              <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : cat.color}`} />
            </div>
            <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>{cat.label}</span>
            <span className="text-[10px] text-slate-400">{cat.eta}</span>
            {price && (
              <span className={`text-xs font-semibold ${isSelected ? 'text-yellow-300' : 'text-slate-300'}`}>
                ~{price.toLocaleString()} F
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}