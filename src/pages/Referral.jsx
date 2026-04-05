import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Gift, Copy, CheckCircle, Users, Star, Zap, Share2, Trophy, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

// Paliers pyramidaux : plus tu as de filleuls, plus chaque nouveau filleul rapporte
const PYRAMID_LEVELS = [
  { min: 0,  max: 2,  label: '🥉 Bronze',  pointsPerReferral: 2,   bonus: 0,   color: 'from-orange-300 to-orange-500',  bg: 'bg-orange-50',  border: 'border-orange-200' },
  { min: 3,  max: 4,  label: '🥈 Argent',  pointsPerReferral: 3,   bonus: 1,   color: 'from-slate-400 to-slate-600',    bg: 'bg-slate-50',   border: 'border-slate-300' },
  { min: 5,  max: 9,  label: '🥇 Or',      pointsPerReferral: 4,   bonus: 2,   color: 'from-yellow-400 to-amber-500',   bg: 'bg-yellow-50',  border: 'border-yellow-300' },
  { min: 10, max: 19, label: '💎 Diamant', pointsPerReferral: 6,   bonus: 4,   color: 'from-blue-400 to-blue-600',      bg: 'bg-blue-50',    border: 'border-blue-300' },
  { min: 20, max: 999,label: '👑 Légende', pointsPerReferral: 10,  bonus: 8,   color: 'from-purple-500 to-pink-600',    bg: 'bg-purple-50',  border: 'border-purple-300' },
];

const getCurrentLevel = (count) => PYRAMID_LEVELS.find(l => count >= l.min && count <= l.max) || PYRAMID_LEVELS[0];
const getNextLevel = (count) => PYRAMID_LEVELS.find(l => l.min > count) || null;

const REWARDS = [
  { milestone: 1, label: '1 filleul', reward: '2 pts = 2 crédits', emoji: '🎁', color: 'from-orange-400 to-orange-600' },
  { milestone: 3, label: '3 filleuls', reward: '3 pts/filleul', emoji: '🥈', color: 'from-slate-400 to-slate-600' },
  { milestone: 5, label: '5 filleuls', reward: '4 pts/filleul', emoji: '🥇', color: 'from-yellow-400 to-amber-600' },
  { milestone: 10, label: '10 filleuls', reward: '6 pts/filleul', emoji: '💎', color: 'from-blue-400 to-blue-600' },
  { milestone: 20, label: '20 filleuls', reward: '10 pts/filleul', emoji: '👑', color: 'from-purple-400 to-purple-700' },
];

const USAGES = [
  { icon: '🛒', label: 'Contacter un vendeur', desc: '2 crédits' },
  { icon: '📢', label: 'Publier une annonce', desc: '100 crédits' },
  { icon: '⚡', label: 'Vente Flash', desc: '100 crédits' },
  { icon: '💼', label: 'Opportunité B2B', desc: '150 crédits' },
  { icon: '🚀', label: 'Booster une annonce', desc: '50 crédits' },
  { icon: '💬', label: 'Chat déverrouillé', desc: '2 crédits' },
];

function generateCode(email) {
  const base = email.split('@')[0].toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 6);
  const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${base}${suffix}`;
}

export default function Referral() {
  const [user, setUser] = useState(null);
  const [referralCode, setReferralCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [codeMsg, setCodeMsg] = useState(null);
  const [convertAmount, setConvertAmount] = useState('');
  const [convertMsg, setConvertMsg] = useState(null);
  const [converting, setConverting] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(u => {
      if (!u) return;
      setUser(u);
      const savedCode = u.referral_code || generateCode(u.email);
      if (!u.referral_code) {
        base44.auth.updateMe({ referral_code: savedCode });
      }
      setReferralCode(savedCode);
    }).catch(() => {});
  }, []);

  const { data: myReferrals = [] } = useQuery({
    queryKey: ['referrals', user?.email],
    queryFn: () => base44.entities.Referral.filter({ referrer_email: user.email }),
    enabled: !!user?.email,
  });

  // Points balance (stored separately from wallet credits)
  const { data: pointsBalance, refetch: refetchPoints } = useQuery({
    queryKey: ['points-balance', user?.email],
    queryFn: async () => {
      const records = await base44.entities.UserTokenBalance.filter({ user_email: user.email });
      return records?.[0] || null;
    },
    enabled: !!user?.email,
  });

  const { data: wallet, refetch: refetchWallet } = useQuery({
    queryKey: ['wallet-referral', user?.email],
    queryFn: async () => {
      const wallets = await base44.entities.Wallet.filter({ user_email: user.email });
      return wallets?.[0] || null;
    },
    enabled: !!user?.email,
  });

  const handleConvert = async () => {
    const amount = parseInt(convertAmount);
    if (!amount || amount <= 0) return;
    const available = pointsBalance?.referral_points || 0;
    if (amount > available) {
      setConvertMsg({ type: 'error', text: `Vous n'avez que ${available} points disponibles.` });
      return;
    }
    setConverting(true);
    setConvertMsg(null);
    // Déduire les points
    if (pointsBalance) {
      await base44.entities.UserTokenBalance.update(pointsBalance.id, {
        referral_points: available - amount,
      });
    }
    // Créditer le wallet
    if (wallet) {
      await base44.entities.Wallet.update(wallet.id, {
        balance: (wallet.balance || 0) + amount,
        total_earned: (wallet.total_earned || 0) + amount,
      });
    } else {
      await base44.entities.Wallet.create({
        user_email: user.email,
        balance: amount,
        total_earned: amount,
        total_spent: 0,
      });
    }
    await refetchPoints();
    await refetchWallet();
    setConvertMsg({ type: 'success', text: `✅ ${amount} points convertis en ${amount} crédits dans votre portefeuille !` });
    setConvertAmount('');
    setConverting(false);
  };

  const referralLink = `${window.location.origin}?ref=${referralCode}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(`🎉 Rejoins OXCAR avec mon code de parrainage *${referralCode}* et reçois 200 crédits offerts !\n👉 ${referralLink}`);
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  const submitCode = async () => {
    if (!user) { base44.auth.redirectToLogin(); return; }
    if (!inputCode.trim()) return;
    setCodeMsg(null);

    // Vérifier que le code existe et appartient à un autre utilisateur
    const refs = await base44.entities.Referral.filter({ referral_code: inputCode.trim().toUpperCase() });
    const alreadyUsed = await base44.entities.Referral.filter({ referred_email: user.email });

    if (alreadyUsed.length > 0) {
      setCodeMsg({ type: 'error', text: 'Vous avez déjà utilisé un code de parrainage.' });
      return;
    }
    if (inputCode.trim().toUpperCase() === referralCode) {
      setCodeMsg({ type: 'error', text: 'Vous ne pouvez pas utiliser votre propre code.' });
      return;
    }

    // Trouver le parrain
    const users = await base44.entities.User.filter({});
    const referrer = users.find(u => u.referral_code === inputCode.trim().toUpperCase());

    if (!referrer) {
      setCodeMsg({ type: 'error', text: 'Code invalide. Vérifiez et réessayez.' });
      return;
    }

    // Créer le parrainage
    await base44.entities.Referral.create({
      referrer_email: referrer.email,
      referrer_name: referrer.full_name,
      referred_email: user.email,
      referred_name: user.full_name,
      referral_code: inputCode.trim().toUpperCase(),
      status: 'rewarded',
      reward_credits: 500,
      bonus_credits: 200,
    });

    // Ajouter 1 point au filleul (bonus fixe)
    const myPoints = await base44.entities.UserTokenBalance.filter({ user_email: user.email });
    if (myPoints.length > 0) {
      await base44.entities.UserTokenBalance.update(myPoints[0].id, {
        referral_points: (myPoints[0].referral_points || 0) + 1,
      });
    } else {
      await base44.entities.UserTokenBalance.create({ user_email: user.email, referral_points: 1 });
    }

    // Calculer les points du parrain selon son niveau pyramidal
    const referrerReferrals = await base44.entities.Referral.filter({ referrer_email: referrer.email });
    const referrerCount = referrerReferrals.length; // compte AVANT ce nouveau filleul
    const level = getCurrentLevel(referrerCount);
    const earnedPoints = level.pointsPerReferral;

    // Ajouter les points au parrain
    const refPoints = await base44.entities.UserTokenBalance.filter({ user_email: referrer.email });
    if (refPoints.length > 0) {
      await base44.entities.UserTokenBalance.update(refPoints[0].id, {
        referral_points: (refPoints[0].referral_points || 0) + earnedPoints,
      });
    } else {
      await base44.entities.UserTokenBalance.create({ user_email: referrer.email, referral_points: earnedPoints });
    }

    setCodeMsg({ type: 'success', text: `🎉 Code validé ! +1 point ajouté à votre solde. Votre parrain a gagné ${earnedPoints} points (niveau ${level.label}) !` });
    setInputCode('');
    queryClient.invalidateQueries(['referrals']);
  };

  const completed = myReferrals.filter(r => r.status === 'rewarded' || r.status === 'completed').length;
  const nextMilestone = REWARDS.find(r => r.milestone > completed) || REWARDS[REWARDS.length - 1];
  const progress = Math.min((completed / nextMilestone.milestone) * 100, 100);

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 rounded-2xl p-8 text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 text-orange-200 text-sm font-semibold mb-3">
            <Gift className="w-4 h-4" /> Programme de Parrainage
          </div>
          <h1 className="text-3xl font-bold mb-2">Parrainez & Gagnez !</h1>
          <p className="text-orange-100 text-lg mb-1">Invitez vos proches et recevez <strong className="text-white">2 points</strong> par filleul.</p>
          <p className="text-orange-200 text-sm mb-3">Votre filleul reçoit <strong className="text-white">1 point offert</strong> à l'inscription.</p>
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-sm font-bold">
            🔄 1 point = 1 crédit — utilisable sur toute la plateforme
          </div>
        </div>
      </motion.div>

      {/* Niveau Pyramidal */}
      {user && (() => {
        const level = getCurrentLevel(completed);
        const next = getNextLevel(completed);
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className={`rounded-2xl border-2 p-6 shadow-sm ${level.bg} ${level.border}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">Votre niveau</p>
                <h2 className={`text-2xl font-black bg-gradient-to-r ${level.color} bg-clip-text text-transparent`}>{level.label}</h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 mb-1">Points par filleul</p>
                <p className={`text-3xl font-black bg-gradient-to-r ${level.color} bg-clip-text text-transparent`}>{level.pointsPerReferral.toLocaleString()}</p>
              </div>
            </div>

            {/* Barre de progression vers le prochain niveau */}
            {next && (
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>{completed} filleul{completed !== 1 ? 's' : ''}</span>
                  <span>Prochain niveau {next.label} à {next.min} filleuls → {next.pointsPerReferral.toLocaleString()} pts/filleul</span>
                </div>
                <div className="w-full bg-white/60 rounded-full h-3">
                  <div
                    className={`bg-gradient-to-r ${level.color} h-3 rounded-full transition-all duration-700`}
                    style={{ width: `${Math.min(((completed - level.min) / (next.min - level.min)) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1 text-right">Plus que {next.min - completed} filleul{next.min - completed !== 1 ? 's' : ''} pour monter !</p>
              </div>
            )}
            {!next && (
              <div className="text-center py-2">
                <span className="text-sm font-bold text-purple-700">🏆 Niveau maximum atteint ! Vous gagnez le maximum de points.</span>
              </div>
            )}

            {/* Tableau des niveaux */}
            <div className="mt-4 grid grid-cols-5 gap-1">
              {PYRAMID_LEVELS.map((l, i) => {
                const active = l.label === level.label;
                return (
                  <div key={i} className={`rounded-lg p-2 text-center border transition-all ${active ? `border-2 ${l.border} bg-white/80 scale-105 shadow` : 'border-transparent bg-white/30'}`}>
                    <p className="text-base">{l.label.split(' ')[0]}</p>
                    <p className="text-[10px] font-bold text-slate-600">{l.pointsPerReferral >= 1000 ? `${l.pointsPerReferral/1000}k` : l.pointsPerReferral}</p>
                    <p className="text-[9px] text-slate-400">pts</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        );
      })()}

      {/* Mon code */}
      {user && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-orange-500" /> Mon code de parrainage
          </h2>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 bg-orange-50 border-2 border-orange-200 rounded-xl px-5 py-4 text-center">
              <span className="text-3xl font-black tracking-widest text-orange-600">{referralCode}</span>
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={copyLink} variant="outline" className="flex-1 gap-2 border-orange-200 text-orange-600 hover:bg-orange-50">
              {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copié !' : 'Copier le lien'}
            </Button>
            <Button onClick={shareWhatsApp} className="flex-1 gap-2 bg-green-500 hover:bg-green-600 text-white">
              💬 Partager WhatsApp
            </Button>
          </div>
        </motion.div>
      )}

      {/* Convertir des points en crédits */}
      {user && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
          className="bg-white rounded-2xl border-2 border-orange-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
            <Coins className="w-5 h-5 text-orange-500" /> Convertir mes points en crédits
          </h2>
          <div className="flex items-center gap-4 mb-4 mt-3">
            <div className="flex-1 bg-orange-50 rounded-xl p-4 text-center border border-orange-200">
              <p className="text-xs text-orange-500 font-semibold uppercase mb-1">Points disponibles</p>
              <p className="text-3xl font-black text-orange-600">{pointsBalance?.referral_points || 0}</p>
            </div>
            <div className="text-2xl text-slate-400 font-bold">→</div>
            <div className="flex-1 bg-green-50 rounded-xl p-4 text-center border border-green-200">
              <p className="text-xs text-green-600 font-semibold uppercase mb-1">Crédits wallet</p>
              <p className="text-3xl font-black text-green-600">{Math.floor(wallet?.balance || 0)}</p>
            </div>
          </div>
          <p className="text-xs text-slate-400 mb-3 text-center">1 point = 1 crédit · Entrez le nombre de points à convertir</p>
          <div className="flex gap-3">
            <Input
              type="number"
              min="1"
              max={pointsBalance?.referral_points || 0}
              value={convertAmount}
              onChange={e => setConvertAmount(e.target.value)}
              placeholder={`Max ${pointsBalance?.referral_points || 0} pts`}
              className="flex-1 text-center font-bold text-lg"
            />
            <Button
              onClick={handleConvert}
              disabled={converting || !convertAmount || parseInt(convertAmount) <= 0 || parseInt(convertAmount) > (pointsBalance?.referral_points || 0)}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 gap-2"
            >
              {converting ? '...' : <><Coins className="w-4 h-4" /> Convertir</>}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {[50, 100, 200, 500].filter(v => v <= (pointsBalance?.referral_points || 0)).map(v => (
              <button key={v} onClick={() => setConvertAmount(String(v))}
                className="px-3 py-1 rounded-full text-xs font-bold border border-orange-200 text-orange-600 hover:bg-orange-50 transition-all">
                {v} pts
              </button>
            ))}
            {(pointsBalance?.referral_points || 0) > 0 && (
              <button onClick={() => setConvertAmount(String(pointsBalance?.referral_points))}
                className="px-3 py-1 rounded-full text-xs font-bold border border-orange-400 bg-orange-50 text-orange-700 hover:bg-orange-100 transition-all">
                Tout convertir
              </button>
            )}
          </div>
          {convertMsg && (
            <div className={`mt-3 p-3 rounded-lg text-sm font-semibold ${convertMsg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {convertMsg.text}
            </div>
          )}
        </motion.div>
      )}

      {/* Entrer un code */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" /> Vous avez un code de parrainage ?
        </h2>
        <p className="text-sm text-slate-500 mb-4">Entrez le code d'un ami pour recevoir <strong className="text-orange-600">1 point offert</strong> = 1 crédit utilisable partout sur la plateforme !</p>
        <div className="flex gap-3">
          <Input
            value={inputCode}
            onChange={e => setInputCode(e.target.value.toUpperCase())}
            placeholder="Ex: JEAN5X2"
            className="flex-1 uppercase font-mono tracking-widest text-center text-lg font-bold"
            maxLength={10}
          />
          <Button onClick={submitCode} className="bg-orange-500 hover:bg-orange-600 text-white px-6">
            Valider
          </Button>
        </div>
        {codeMsg && (
          <div className={`mt-3 p-3 rounded-lg text-sm font-semibold ${codeMsg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {codeMsg.text}
          </div>
        )}
      </motion.div>

      {/* Récompenses */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" /> Paliers de récompenses
        </h2>
        <p className="text-sm text-slate-500 mb-5">Plus vous parrainez, plus vous gagnez !</p>

        {user && (
          <div className="mb-6">
            <div className="flex justify-between text-sm font-semibold text-slate-600 mb-2">
              <span>{completed} filleul{completed !== 1 ? 's' : ''} parrainé{completed !== 1 ? 's' : ''}</span>
              <span>Prochain palier : {nextMilestone.milestone}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-orange-400 to-orange-600 h-3 rounded-full transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {REWARDS.map((r, i) => {
            const done = completed >= r.milestone;
            return (
              <motion.div
                key={i}
                whileHover={{ scale: 1.03 }}
                className={`rounded-xl p-4 border-2 relative overflow-hidden ${done ? 'border-green-300 bg-green-50' : 'border-slate-200 bg-slate-50'}`}
              >
                {done && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  </div>
                )}
                <div className="text-3xl mb-2">{r.emoji}</div>
                <p className="font-bold text-slate-800 text-sm">{r.label}</p>
                <p className={`font-black text-base bg-gradient-to-r ${r.color} bg-clip-text text-transparent`}>{r.reward}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Mes filleuls */}
      {user && myReferrals.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" /> Mes filleuls ({myReferrals.length})
          </h2>
          <div className="space-y-3">
            {myReferrals.map((ref, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-orange-100 rounded-full flex items-center justify-center font-bold text-orange-600 text-sm">
                    {(ref.referred_name || ref.referred_email)?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{ref.referred_name || ref.referred_email}</p>
                    <p className="text-xs text-slate-400">{new Date(ref.created_date).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                  <Coins className="w-3 h-3" /> +{ref.reward_credits} pts → crédits
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Utilisation des crédits */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
          <Coins className="w-5 h-5 text-orange-500" /> Vos points = Crédits utilisables partout
        </h2>
        <p className="text-sm text-slate-500 mb-4">Les points gagnés par parrainage sont automatiquement convertis en crédits. <strong className="text-orange-600">1 point = 1 crédit.</strong> Utilisez-les pour toutes vos actions sur OXCAR :</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {USAGES.map((u, i) => (
            <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-2xl">{u.icon}</span>
              <div>
                <p className="text-xs font-semibold text-slate-700">{u.label}</p>
                <p className="text-xs text-orange-500 font-bold">{u.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3">
          <span className="text-2xl">💡</span>
          <div>
            <p className="text-sm font-bold text-orange-800">Vos crédits ne expirent jamais !</p>
            <p className="text-xs text-orange-600 mt-0.5">Accumulez un maximum de points via le parrainage et dépensez-les quand vous voulez sur la plateforme.</p>
          </div>
        </div>
      </motion.div>

      {/* Comment ça marche */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500" /> Comment ça marche ?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
          {[
            { icon: '📤', title: 'Partagez votre code', desc: 'Envoyez votre code unique à vos amis via WhatsApp, SMS ou réseaux sociaux.' },
            { icon: '✅', title: 'Votre ami s\'inscrit', desc: 'Il crée son compte OXCAR et entre votre code de parrainage.' },
            { icon: '🎯', title: 'Points crédités', desc: 'Vous recevez 2 points, votre ami reçoit 1 point automatiquement.' },
            { icon: '🛍️', title: 'Dépensez partout', desc: '1 point = 1 crédit. Utilisez vos crédits pour toutes vos activités sur OXCAR.' },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-2xl mb-3">{s.icon}</div>
              <p className="font-bold text-slate-800 text-sm mb-1">{s.title}</p>
              <p className="text-xs text-slate-500">{s.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}