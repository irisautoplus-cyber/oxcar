import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';

const ACTIVITIES = [
  { msg: "Kouamé vient de réserver un taxi moto 🛵", delay: 0 },
  { msg: "Ama a acheté un iPhone 12 à -35% ⚡", delay: 3000 },
  { msg: "Fatou a trouvé un plombier en 2 min 🔧", delay: 6000 },
  { msg: "3 personnes regardent cette vente flash 👀", delay: 9000 },
  { msg: "Koffi vient de publier une opportunité 💼", delay: 12000 },
  { msg: "Aïcha a contacté un coiffeur disponible 💇", delay: 15000 },
  { msg: "12 nouvelles opportunités ajoutées ce matin 🔥", delay: 18000 },
  { msg: "Ibrahim a vendu son article en 8 min ⚡", delay: 21000 },
  { msg: "Nouveau service disponible : climatisation ❄️", delay: 24000 },
  { msg: "Vente flash se termine dans 23 min ⏰", delay: 27000 },
];

export default function LiveActivityTicker() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentIdx(prev => (prev + 1) % ACTIVITIES.length);
        setVisible(true);
      }, 400);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-900 text-white px-4 py-2 flex items-center gap-3 overflow-hidden">
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-xs font-semibold text-green-400 uppercase tracking-wide">En direct</span>
      </div>
      <div
        className={`text-xs text-slate-200 transition-all duration-400 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}
        style={{ transition: 'opacity 0.3s, transform 0.3s' }}
      >
        {ACTIVITIES[currentIdx].msg}
      </div>
    </div>
  );
}