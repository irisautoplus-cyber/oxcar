import { useState, useEffect } from 'react';
import { X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TopPromoBanner() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Masquer après 8 secondes
    const timer = setTimeout(() => setIsVisible(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="bg-gradient-to-r from-orange-500 via-orange-500 to-red-500 text-white py-3 px-4 sticky top-0 z-50 shadow-lg"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <Zap className="w-5 h-5 shrink-0 animate-pulse" />
              <div className="text-sm md:text-base font-semibold leading-tight">
                🎯 <strong>PROMO EXCLUSIVE:</strong> Gagnez 1000 crédits gratuits! Inscription limitée à 48h.
                <span className="ml-2 inline-block text-xs bg-red-600 px-2 py-1 rounded font-bold">-50%</span>
              </div>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors shrink-0"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}