import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Zap, X, Clock } from 'lucide-react';

export default function ExclusivePromoBar() {
  const [isVisible, setIsVisible] = useState(true);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      // Offre 24h renouvelable sur 7 jours
      const endTime = new Date(Date.now() + 24 * 60 * 60 * 1000).getTime();
      const now = new Date().getTime();
      const difference = endTime - now;

      if (difference <= 0) {
        setTimeLeft('Renouvelée');
        return;
      }

      const hours = Math.floor(difference % (24 * 60 * 60 * 1000) / (60 * 60 * 1000));
      const minutes = Math.floor(difference % (60 * 60 * 1000) / (60 * 1000));

      setTimeLeft(`${hours}h ${minutes}m`);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000); // Mettre à jour chaque minute
    return () => clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 text-white py-3 px-4 flex items-center justify-between gap-4">
      
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }}>
          <Zap className="w-5 h-5 shrink-0" />
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-black uppercase tracking-wider">🎁 OFFRE EXCLUSIVE</p>
          <p className="text-xs text-white/90">Inscris-toi maintenant et gagne 50 crédit de bonus pour profiter de nos offres</p>
          <p className="text-xs text-white/80 mt-0.5"></p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-300 to-orange-300 text-red-700 px-4 py-2 rounded-lg font-bold">
          
          <Clock className="w-5 h-5 animate-pulse" />
          <div className="text-center">
            <p className="text-sm font-black">{timeLeft}</p>
            <p className="text-xs font-semibold">RESTE</p>
          </div>
        </motion.div>
        <button
          onClick={() => setIsVisible(false)}
          className="p-1 hover:bg-white/20 rounded transition-colors">
          
          <X className="w-5 h-5" />
        </button>
      </div>
    </motion.div>);

}