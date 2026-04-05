/**
 * Composant d'addiction pour les annonces :
 * - Compteur de vues simulé
 * - Nombre de personnes intéressées en ce moment
 * - Badge "Nouveau" si < 24h
 * - Aperçu flouté du contact caché
 * - Bouton pulsant avec urgence
 */
import { useState, useEffect } from 'react';
import { Eye, Users, Lock, Flame, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Génère un chiffre stable basé sur l'id de l'annonce
function seedRandom(id, min, max) {
  let hash = 0;
  for (let i = 0; i < (id || '').length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return min + Math.abs(hash % (max - min));
}

export function ViewCounter({ id, createdDate }) {
  const baseViews = seedRandom(id, 18, 340);
  const [views, setViews] = useState(baseViews);
  const isNew = createdDate && (new Date() - new Date(createdDate)) < 86400000;

  useEffect(() => {
    // Incrémente doucement pour simuler du trafic en direct
    const t = setInterval(() => {
      setViews(v => v + Math.floor(Math.random() * 2));
    }, 8000 + Math.random() * 12000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex items-center gap-2 text-[10px] text-slate-400">
      {isNew && (
        <span className="bg-green-500 text-white font-bold px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wide animate-pulse">
          Nouveau
        </span>
      )}
      <span className="flex items-center gap-1">
        <Eye className="w-3 h-3" /> {views} vues
      </span>
    </div>
  );
}

export function InterestedBadge({ id }) {
  const count = seedRandom(id + 'i', 2, 18);
  return (
    <div className="flex items-center gap-1.5 text-[10px] font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-lg">
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Flame className="w-3 h-3" />
      </motion.div>
      <span><strong>{count}</strong> personnes intéressées en ce moment</span>
    </div>
  );
}

export function BlurredContactPreview({ email, phone }) {
  // Masque partiellement le contact pour donner envie
  const masked = email
    ? email.slice(0, 3) + '●●●●●@' + email.split('@')[1]?.slice(0, 2) + '●●●.com'
    : '●●● ●● ●● ●●';
  return (
    <div className="relative rounded-lg overflow-hidden mt-1">
      <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 select-none blur-[3px] pointer-events-none">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-6 bg-slate-300 rounded-full" />
          <span className="font-medium">{masked}</span>
        </div>
        {phone && <div className="text-slate-400">📞 ●● ●● ●● ●● ●●</div>}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600 bg-white/90 px-2 py-1 rounded-full border border-slate-200 shadow-sm">
          <Lock className="w-3 h-3" /> Débloquez pour voir
        </div>
      </div>
    </div>
  );
}

export function UnlockButton({ onClick, label = "Voir Détail & Contact — 1 crédit", disabled }) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    // Pulse toutes les 5s pour attirer l'attention
    const t = setInterval(() => setPulse(true), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      animate={pulse ? { boxShadow: ['0 0 0 0 rgba(249,115,22,0)', '0 0 0 8px rgba(249,115,22,0.3)', '0 0 0 0 rgba(249,115,22,0)'] } : {}}
      onAnimationComplete={() => setPulse(false)}
      transition={{ duration: 0.6 }}
      className="mt-1 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-300 disabled:to-gray-300 text-white text-xs font-bold py-3 rounded-xl transition-colors shadow-md shadow-orange-200"
    >
      <Lock className="w-3.5 h-3.5" />
      {label}
    </motion.button>
  );
}