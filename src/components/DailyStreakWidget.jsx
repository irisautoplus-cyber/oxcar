import { useState, useEffect } from 'react';
import { Flame, Gift } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function DailyStreakWidget({ userEmail }) {
  const [streak, setStreak] = useState(null);
  const [bonusEarned, setBonusEarned] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkStreak = async () => {
      try {
        setLoading(true);
        
        // Récupérer ou créer le streak
        const streakData = await base44.entities.UserStreak.filter({
          user_email: userEmail
        }).then(results => results?.[0]);

        if (!streakData) {
          // Première connexion
          const newStreak = await base44.entities.UserStreak.create({
            user_email: userEmail,
            current_streak: 1,
            longest_streak: 1,
            last_login_date: new Date().toISOString().split('T')[0]
          });
          setStreak(newStreak);
          setBonusEarned(100);
        } else {
          const today = new Date().toISOString().split('T')[0];
          const lastLogin = streakData.last_login_date;
          const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

          if (lastLogin === today) {
            // Déjà connecté aujourd'hui
            setStreak(streakData);
          } else if (lastLogin === yesterday) {
            // Continuation du streak
            const newStreak = streakData.current_streak + 1;
            const bonus = newStreak % 5 === 0 ? 500 : 100; // 500 FCFA tous les 5 jours
            
            await base44.entities.UserStreak.update(streakData.id, {
              current_streak: newStreak,
              longest_streak: Math.max(newStreak, streakData.longest_streak),
              last_login_date: today,
              total_bonus_earned: streakData.total_bonus_earned + bonus
            });

            const updated = await base44.entities.UserStreak.filter({
              user_email: userEmail
            }).then(results => results?.[0]);

            setStreak(updated);
            setBonusEarned(bonus);
          } else {
            // Streak cassé
            await base44.entities.UserStreak.update(streakData.id, {
              current_streak: 1,
              last_login_date: today
            });

            const updated = await base44.entities.UserStreak.filter({
              user_email: userEmail
            }).then(results => results?.[0]);

            setStreak(updated);
            setBonusEarned(100);
          }
        }
      } catch (err) {
        console.error('Erreur streak:', err);
      } finally {
        setLoading(false);
      }
    };

    checkStreak();
  }, [userEmail]);

  if (loading || !streak) return null;

  return (
    <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-6 text-white shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-6 h-6 animate-bounce" />
            <h3 className="font-bold text-lg">Série quotidienne</h3>
          </div>
          <p className="text-3xl font-bold">{streak.current_streak} jours</p>
          <p className="text-orange-100 text-sm mt-1">Meilleur: {streak.longest_streak} jours</p>
        </div>
        {bonusEarned && (
          <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3 text-center">
            <Gift className="w-5 h-5 mx-auto mb-1" />
            <p className="text-xs font-semibold">+{bonusEarned} FCFA</p>
          </div>
        )}
      </div>
      {streak.current_streak % 5 === 0 && streak.current_streak > 0 && (
        <div className="mt-4 bg-white/10 rounded-lg p-3 text-center">
          <p className="text-sm font-semibold">🎉 Vous avez atteint {streak.current_streak} jours!</p>
        </div>
      )}
    </div>
  );
}