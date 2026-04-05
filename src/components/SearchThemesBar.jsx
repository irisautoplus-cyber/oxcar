import { Link } from 'react-router-dom';
import { ShoppingBag, Zap, TrendingUp, Wrench, Briefcase, Home, Cpu, Car, Scissors, Package } from 'lucide-react';

const THEMES = [
  { label: 'Électronique', icon: Cpu, path: '/marketplace?cat=électronique', type: 'cat' },
  { label: 'Mode', icon: Scissors, path: '/marketplace?cat=mode', type: 'cat' },
  { label: 'Ventes Flash', icon: Zap, path: '/flash-sales', type: 'hot' },
  { label: 'Services', icon: Wrench, path: '/services', type: 'cat' },
  { label: 'Opportunités', icon: TrendingUp, path: '/opportunities', type: 'hot' },
  { label: 'Immobilier', icon: Home, path: '/marketplace?cat=maison', type: 'cat' },
  { label: 'Auto/Moto', icon: Car, path: '/services?cat=mécanique_auto', type: 'hot' },
  { label: 'Emploi', icon: Briefcase, path: '/opportunities?type=emploi', type: 'hot' },
  { label: 'Alimentation', icon: Package, path: '/marketplace?cat=alimentation', type: 'cat' },
  { label: 'Marketplace', icon: ShoppingBag, path: '/marketplace', type: 'cat' },
];

const typeStyle = {
  hot: 'bg-orange-50 text-orange-600 hover:bg-orange-100 border border-orange-200',
  cat: 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200',
};

export default function SearchThemesBar() {
  return (
    <div className="bg-white border-b border-gray-100 px-4 py-2 overflow-x-auto scrollbar-hide">
      <div className="flex items-center gap-2 min-w-max">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide shrink-0 mr-1">Thèmes :</span>
        {THEMES.map(({ label, icon: Icon, path, type }) => (
          <Link
            key={label}
            to={path}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${typeStyle[type]}`}
          >
            <Icon className="w-3 h-3" />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}