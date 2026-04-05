import { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Vérifier si l'app est déjà installée
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Dès que l'événement est capturé, vérifier si l'utilisateur est connecté
      // Si oui, déclencher l'installation automatiquement
      base44.auth.me().then(user => {
        if (user) {
          e.prompt();
        } else {
          // Sinon afficher le prompt après 10 secondes
          setTimeout(() => setShowPrompt(true), 10000);
        }
      }).catch(() => {
        setTimeout(() => setShowPrompt(true), 10000);
      });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowPrompt(false);
      setIsInstalled(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
  };

  if (isInstalled || !showPrompt || !deferredPrompt) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-white border-t border-gray-200 shadow-lg md:bottom-6 md:left-6 md:right-auto md:max-w-sm md:rounded-lg">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center shrink-0">
          <Download className="w-6 h-6 text-orange-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-slate-800 mb-1">Installer OXCAR</h3>
          <p className="text-sm text-slate-600 mb-3">
            Accédez rapidement à la plateforme directement depuis votre écran d'accueil
          </p>
          <Button
            onClick={handleInstall}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white h-9 text-sm"
          >
            Installer maintenant
          </Button>
        </div>
        <button
          onClick={handleDismiss}
          className="text-slate-400 hover:text-slate-600 shrink-0 mt-0.5"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}