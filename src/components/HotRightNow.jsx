import { TrendingUp, Users, Clock } from 'lucide-react';

const HOT_ITEMS = [
  { emoji: '📱', label: 'iPhone reconditionnés', viewers: 47, trend: '+23%', category: 'marketplace' },
  { emoji: '🚗', label: 'Taxi Cocody → Plateau', viewers: 31, trend: 'Chaud 🔥', category: 'transport' },
  { emoji: '⚡', label: 'Électriciens disponibles', viewers: 19, trend: '3 dispo', category: 'services' },
  { emoji: '💼', label: 'Mission revente import', viewers: 28, trend: 'Urgent', category: 'opportunities' },
];

const routeMap = {
  marketplace: '/marketplace',
  transport: '/transport',
  services: '/services',
  opportunities: '/opportunities',
};

export default function HotRightNow() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-red-500" />
        <h2 className="font-bold text-slate-800">🔥 En ce moment</h2>
        <span className="ml-auto text-xs text-slate-400 flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse inline-block" />
          Temps réel
        </span>
      </div>
      <div className="space-y-3">
        {HOT_ITEMS.map((item, i) => (
          <a key={i} href={routeMap[item.category]} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">
              {item.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-700 truncate">{item.label}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Users className="w-3 h-3" /> {item.viewers} regardent
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded-full shrink-0">
              {item.trend}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}