import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { X, Zap, Volume2 } from 'lucide-react';
import SocialShareButton from './SocialShareButton';

export default function FloatingSpotsBanner() {
  const [spot, setSpot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(true);
  const [index, setIndex] = useState(0);

  const spots = [
    { type: 'testimonial', emoji: '⭐', content: '2400+ vendeurs ont augmenté leurs revenus de 50% en moyenne' },
    { type: 'stat', emoji: '📈', content: '10k transactions par jour | 890+ services disponibles' },
    { type: 'quote', emoji: '🎯', content: 'Rejoignez la révolution du marketplace! Gagnez dès aujourd\'hui →' }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % spots.length);
      loadSpot();
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const loadSpot = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('generateAddictiveSpots', { spotType: 'all' });
      if (response.data?.spot) {
        setSpot(response.data.spot);
      }
    } catch (error) {
      console.error('Failed to load spot:', error);
    }
    setLoading(false);
  };

  const currentSpot = spot || spots[index];

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed top-20 right-6 z-40 max-w-xs"
      >
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="bg-gradient-to-br from-orange-500 via-orange-400 to-amber-500 rounded-2xl shadow-2xl p-4 text-white border border-orange-300"
        >
          {/* Close */}
          <button
            onClick={() => setVisible(false)}
            className="absolute top-2 right-2 p-1 hover:bg-orange-600/30 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Content */}
          <div className="flex items-start gap-3 pr-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-2xl shrink-0"
            >
              {currentSpot.emoji}
            </motion.div>
            <div className="flex-1">
              <p className="text-sm font-semibold leading-snug">{currentSpot.content}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-3">
            <SocialShareButton text={currentSpot.content} />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={loadSpot}
              disabled={loading}
              className="flex-1 px-3 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? '⏳ Chargement...' : 'Nouveau spot'}
            </motion.button>
          </div>

          {/* Pulse animation */}
          <motion.div
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-2xl border-2 border-orange-300 pointer-events-none"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}