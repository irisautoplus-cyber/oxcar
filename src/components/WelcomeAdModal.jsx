import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Gift, Users, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function WelcomeAdModal() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenWelcomeAd = localStorage.getItem('welcomeAdSeen');
    if (!hasSeenWelcomeAd) {
      setTimeout(() => setIsVisible(true), 500);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem('welcomeAdSeen', 'true');
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-96 max-w-[calc(100vw-32px)]"
          >
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-orange-500/30">
              {/* Background Animation */}
              <motion.div
                animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
                transition={{ duration: 8, repeat: Infinity }}
                className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none"
              />

              {/* Content */}
              <div className="relative p-8 text-center">
                {/* Close Button */}
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400 hover:text-white" />
                </button>

                {/* Header */}
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="mb-4"
                >
                  <h2 className="text-4xl font-black text-white mb-2">
                    Bienvenue sur OXCAR 🚀
                  </h2>
                  <p className="text-orange-400 font-bold text-lg">
                    Le Marché Intelligent d'Afrique
                  </p>
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { icon: Zap, label: 'Ventes Flash', color: 'text-orange-400' },
                    { icon: Gift, label: 'Bonus Gratuits', color: 'text-yellow-400' },
                    { icon: Users, label: 'Millions Actifs', color: 'text-green-400' },
                    { icon: TrendingUp, label: 'Gagnez +300%', color: 'text-blue-400' }
                  ].map((feature, i) => {
                    const Icon = feature.icon;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-3"
                      >
                        <Icon className={`w-5 h-5 ${feature.color} mx-auto mb-1`} />
                        <p className="text-xs text-white font-semibold">{feature.label}</p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* CTA */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="space-y-3"
                >
                  <Button
                    onClick={handleClose}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white text-base font-bold py-6 rounded-xl shadow-lg"
                  >
                    Commencer Maintenant
                  </Button>
                  <button
                    onClick={handleClose}
                    className="w-full text-slate-300 hover:text-white text-sm transition-colors"
                  >
                    Peut-être plus tard
                  </button>
                </motion.div>

                {/* Footer Badge */}
                <motion.p
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-xs text-slate-400 mt-4"
                >
                  ⚡ Offre valable 24h - Bonus inscription inclus
                </motion.p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}