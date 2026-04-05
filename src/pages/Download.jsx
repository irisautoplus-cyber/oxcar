import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Chrome } from 'lucide-react';

export default function DownloadPage() {
  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(userAgent);
    const isAndroid = /android/.test(userAgent);

    // Redirection automatique
    if (isIOS) {
      window.location.href = 'https://apps.apple.com/app/oxcar';
    } else if (isAndroid) {
      window.location.href = 'https://play.google.com/store/apps/details?id=app.oxcar';
    } else {
      // Web - afficher options
      setTimeout(() => {
        window.location.href = '/';
      }, 3000);
    }
  }, []);

  const userAgent = navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipot/.test(userAgent);
  const isAndroid = /android/.test(userAgent);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-6xl mb-6"
        >
          🚀
        </motion.div>

        <h1 className="text-3xl font-bold text-white mb-3">OXCAR</h1>
        
        {isIOS && (
          <>
            <p className="text-orange-400 text-lg font-semibold mb-2">Redirection vers App Store...</p>
            <p className="text-slate-300">Téléchargement automatique en cours 📱</p>
          </>
        )}
        
        {isAndroid && (
          <>
            <p className="text-green-400 text-lg font-semibold mb-2">Redirection vers Google Play...</p>
            <p className="text-slate-300">Téléchargement automatique en cours 📱</p>
          </>
        )}
        
        {!isIOS && !isAndroid && (
          <>
            <p className="text-blue-400 text-lg font-semibold mb-4">Choisissez votre plateforme</p>
            <div className="space-y-3">
              <a
                href="https://apps.apple.com/app/oxcar"
                className="flex items-center justify-center gap-3 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                <Smartphone className="w-5 h-5" />
                iOS
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=app.oxcar"
                className="flex items-center justify-center gap-3 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                <Smartphone className="w-5 h-5" />
                Android
              </a>
              <a
                href="/"
                className="flex items-center justify-center gap-3 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                <Chrome className="w-5 h-5" />
                Version Web
              </a>
            </div>
            <p className="text-slate-400 text-sm mt-6">Redirection automatique en 3 secondes...</p>
          </>
        )}
      </motion.div>
    </div>
  );
}