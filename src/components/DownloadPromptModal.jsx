import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DownloadPromptModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    // Ne pas afficher si déjà installé
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return;
    }

    // Afficher le modal après 1.5s
    setTimeout(() => setIsOpen(true), 1500);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstall = async () => {
    window.location.href = '/download';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-8 text-center text-white relative">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-5xl mb-3"
              >
                🚀
              </motion.div>
              <h2 className="text-2xl font-bold">Rejoignez la révolution!</h2>
              <p className="text-orange-100 text-sm mt-2">Installez OXCAR et gagnez plus chaque jour</p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-orange-600 font-bold text-xs">💰</span>
                  </div>
                  <p className="text-sm text-slate-700"><strong>Gagnez plus</strong> avec accès rapide 24/7</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-orange-600 font-bold text-xs">⚡</span>
                  </div>
                  <p className="text-sm text-slate-700"><strong>Plus rapide</strong> qu'un navigateur web</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-orange-600 font-bold text-xs">🎯</span>
                  </div>
                  <p className="text-sm text-slate-700"><strong>Notifications en direct</strong> des opportunités</p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Button
                  onClick={handleInstall}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:shadow-lg py-6 text-base font-bold flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Installer maintenant
                </Button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full px-4 py-3 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors text-sm"
                >
                  Plus tard
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}