import { useState } from 'react';
import { useTrialStatus } from '@/hooks/useTrialStatus';
import PremiumModal from './PremiumModal';
import { Clock, Zap, X } from 'lucide-react';

export default function TrialBanner() {
  const { isInTrial, isPremium, daysLeft, loading } = useTrialStatus();
  const [dismissed, setDismissed] = useState(false);
  const [showModal, setShowModal] = useState(false);

  if (loading || dismissed) return null;

  const isExpired = daysLeft === 0;

  return (
    <>
      <div className={`px-4 py-3 flex items-center justify-between gap-3 ${isExpired ? 'bg-gradient-to-r from-red-600 to-red-500' : daysLeft <= 2 ? 'bg-gradient-to-r from-orange-600 to-orange-500' : 'bg-gradient-to-r from-violet-700 to-orange-500'} text-white`}>
        <div className="flex items-center gap-2 min-w-0">
          {isExpired ? (
            <>
              <Zap className="w-4 h-4 shrink-0" />
              <span className="font-bold text-sm">Essai expiré.</span>
              <span className="hidden sm:inline text-white/90 text-sm">Passez en Premium pour continuer.</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 shrink-0 animate-pulse" />
              <span className="text-sm">
                <span className="font-black">🎁 Essai GRATUIT 7 JOURS —</span>
                <span className="font-semibold ml-1">Profitez de toutes les fonctionnalités Premium !</span>
                <span className="hidden md:inline text-white/80 ml-1">({daysLeft} jour{daysLeft > 1 ? 's' : ''} restant{daysLeft > 1 ? 's' : ''})</span>
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowModal(true)}
            className="bg-white text-violet-700 hover:bg-yellow-300 hover:text-slate-900 text-xs font-black px-4 py-1.5 rounded-full transition-all shadow-md whitespace-nowrap"
          >
            🚀 PROFITEZ MAINTENANT
          </button>
          {!isExpired && (
            <button onClick={() => setDismissed(true)} className="text-white/60 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      {showModal && <PremiumModal onClose={() => setShowModal(false)} daysLeft={daysLeft} />}
    </>
  );
}