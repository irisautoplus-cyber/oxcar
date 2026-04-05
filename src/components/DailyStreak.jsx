import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Flame, Star, Gift, X } from 'lucide-react';

const REWARDS = [
  { day: 1, label: 'Jour 1', reward: '+10 pts', emoji: '⭐' },
  { day: 2, label: 'Jour 2', reward: '+20 pts', emoji: '🎯' },
  { day: 3, label: 'Jour 3', reward: '+30 pts', emoji: '🔥' },
  { day: 4, label: 'Jour 4', reward: '+50 pts', emoji: '💎' },
  { day: 5, label: 'Jour 5', reward: '+75 pts', emoji: '🏆' },
  { day: 6, label: 'Jour 6', reward: '+100 pts', emoji: '🚀' },
  { day: 7, label: 'Jour 7', reward: 'PREMIUM 1 jour', emoji: '👑' },
];

export default function DailyStreak() {
  const [streak, setStreak] = useState(0);
  const [points, setPoints] = useState(0);
  const [showClaim, setShowClaim] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    // Check localStorage first to avoid unnecessary API calls
    const localClaimed = localStorage.getItem('dailyStreakClaimed');
    if (localClaimed === today) {
      setClaimed(true);
      return;
    }

    const init = async () => {
      const user = await base44.auth.me();
      if (!user) return;
      const savedStreak = user?.streak_days || 0;
      const savedPoints = user?.loyalty_points || 0;
      const lastLogin = user?.last_login_date;

      setStreak(savedStreak);
      setPoints(savedPoints);

      if (lastLogin !== today) {
        setShowClaim(true);
      } else {
        localStorage.setItem('dailyStreakClaimed', today);
        setClaimed(true);
      }
    };
    init().catch(() => {});
  }, []);

  const claimReward = async () => {
    if (claiming) return;
    setClaiming(true);
    const today = new Date().toDateString();
    const user = await base44.auth.me();
    const newStreak = streak + 1;
    const rewardPts = newStreak <= 6 ? newStreak * 10 : 100;
    const newPoints = points + rewardPts;

    // Mettre à jour le profil utilisateur
    await base44.auth.updateMe({
      streak_days: newStreak,
      loyalty_points: newPoints,
      last_login_date: today,
    });

    // Synchroniser l'entité UserTokenBalance (utilisée par le header)
    if (user) {
      const existing = await base44.entities.UserTokenBalance.filter({ user_email: user.email, token_type: 'loyalty_points' });
      if (existing.length > 0) {
        await base44.entities.UserTokenBalance.update(existing[0].id, {
          balance: newPoints,
          total_earned: (existing[0].total_earned || 0) + rewardPts,
          last_updated: new Date().toISOString(),
        });
      } else {
        await base44.entities.UserTokenBalance.create({
          user_email: user.email,
          token_type: 'loyalty_points',
          balance: newPoints,
          total_earned: rewardPts,
          total_spent: 0,
          last_updated: new Date().toISOString(),
        });
      }
    }

    localStorage.setItem('dailyStreakClaimed', today);
    setStreak(newStreak);
    setPoints(newPoints);
    setShowClaim(false);
    setClaimed(true);
    setClaiming(false);
  };

  if (dismissed || claimed) return null;

  return (
    <div className="mx-6 mt-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-4 text-white relative overflow-hidden shadow-lg">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(circle at 80% 50%, white 0%, transparent 60%)'
      }} />
      <button onClick={() => setDismissed(true)} className="absolute top-3 right-3 text-white/60 hover:text-white">
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
          <Flame className="w-6 h-6 text-yellow-300" />
        </div>
        <div>
          <p className="font-bold text-sm">Connexion quotidienne ! 🎉</p>
          <p className="text-xs text-white/80">Revenez chaque jour pour gagner des récompenses</p>
        </div>
      </div>

      {/* Streak days */}
      <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
        {REWARDS.map((r) => (
          <div
            key={r.day}
            className={`shrink-0 flex flex-col items-center p-2 rounded-xl border ${
              streak >= r.day
                ? 'bg-white/30 border-white/50'
                : streak + 1 === r.day
                ? 'bg-white/20 border-white border-2 scale-105'
                : 'bg-white/10 border-white/20 opacity-60'
            }`}
          >
            <span className="text-base leading-none">{r.emoji}</span>
            <span className="text-[10px] font-bold mt-0.5">{r.label}</span>
            <span className="text-[9px] text-white/80">{r.reward}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm">
          <Star className="w-4 h-4 text-yellow-300" />
          <span className="font-bold">{points} pts</span>
          <span className="text-white/70">· Série : {streak} jours</span>
        </div>
        {showClaim && (
          <button
            onClick={claimReward}
            disabled={claiming}
            className="bg-white text-orange-500 font-bold text-sm px-4 py-1.5 rounded-xl hover:bg-orange-50 transition-colors flex items-center gap-1.5 disabled:opacity-60"
          >
            <Gift className="w-4 h-4" /> Réclamer
          </button>
        )}
      </div>
    </div>
  );
}