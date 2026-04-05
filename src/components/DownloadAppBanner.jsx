import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X } from 'lucide-react';

const FEATURES = [
  { emoji: '💰', title: 'Gagnez plus', desc: '+50% de revenus avec accès 24/7', color: 'from-green-500 to-emerald-600' },
  { emoji: '⚡', title: 'Plus rapide', desc: 'Application native = 3x plus vite', color: 'from-orange-500 to-orange-600' },
  { emoji: '🔔', title: 'Notifications', desc: 'Alertes en direct des opportunités', color: 'from-blue-500 to-blue-600' },
  { emoji: '💎', title: 'Premium', desc: '1er mois 50% de réduction', color: 'from-purple-500 to-purple-600' },
  { emoji: '📱', title: 'Hors ligne', desc: 'Fonctionnalités sans internet', color: 'from-red-500 to-red-600' },
  { emoji: '🏆', title: 'Streaks bonus', desc: '+100 pts par jour connecté', color: 'from-yellow-500 to-yellow-600' },
];

export default function DownloadAppBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [currentFeature, setCurrentFeature] = useState(0);
  const [isUserClicked, setIsUserClicked] = useState(false);

  useEffect(() => {
    // Ne pas afficher si déjà installé
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return;
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  useEffect(() => {
    if (!isVisible || isUserClicked) return;
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % FEATURES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isVisible, isUserClicked]);

  const handleInstall = async () => {
    window.location.href = '/download';
  };

  const feature = FEATURES[currentFeature];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-gradient-to-r ${feature.color} text-white p-4 rounded-lg shadow-2xl max-w-sm`}
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <motion.span
                key={currentFeature}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3 }}
                className="text-3xl shrink-0"
              >
                {feature.emoji}
              </motion.span>
              <div className="min-w-0">
                <motion.div
                  key={`${currentFeature}-title`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="font-bold text-sm">{feature.title}</p>
                  <p className="text-xs opacity-90">{feature.desc}</p>
                </motion.div>
              </div>
              <button
                onClick={() => setIsVisible(false)}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors ml-auto shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2 items-center justify-between">
              <div className="flex gap-1">
                {FEATURES.map((_, i) => (
                  <motion.button
                    key={i}
                    onClick={() => {
                      setCurrentFeature(i);
                      setIsUserClicked(true);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      i === currentFeature ? 'w-6 bg-white' : 'w-1.5 bg-white/40'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={handleInstall}
                className="bg-white text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-slate-100 transition-colors flex items-center gap-1 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Installer
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}