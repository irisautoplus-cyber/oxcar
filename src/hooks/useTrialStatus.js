import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export function useTrialStatus() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      setLoading(false);
      // Activate trial on first visit
      if (u && !u.trial_start_date) {
        base44.auth.updateMe({ trial_start_date: new Date().toISOString() });
      }
    }).catch(() => setLoading(false));
  }, []);

  const trialStart = user?.trial_start_date ? new Date(user.trial_start_date) : null;
  const trialEnd = trialStart ? new Date(trialStart.getTime() + 7 * 24 * 60 * 60 * 1000) : null;
  const now = new Date();

  const isInTrial = true; // Essai gratuit illimité activé
  const isPremium = true; // Accès Premium déverrouillé pour tous
  const hasAccess = true;

  const daysLeft = trialEnd ? Math.max(0, Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24))) : 7;

  return { user, loading, isInTrial, isPremium, hasAccess, daysLeft, trialEnd };
}