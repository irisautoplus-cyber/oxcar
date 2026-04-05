import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Gift, ChevronDown, ChevronRight, Users, Coins, Trophy } from 'lucide-react';
import { Input } from '@/components/ui/input';

const PYRAMID_LEVELS = [
  { min: 0,  max: 2,  label: '🥉 Bronze',  pointsPerReferral: 500  },
  { min: 3,  max: 4,  label: '🥈 Argent',  pointsPerReferral: 750  },
  { min: 5,  max: 9,  label: '🥇 Or',      pointsPerReferral: 1000 },
  { min: 10, max: 19, label: '💎 Diamant', pointsPerReferral: 1500 },
  { min: 20, max: 999,label: '👑 Légende', pointsPerReferral: 2500 },
];
const getLevel = (count) => PYRAMID_LEVELS.find(l => count >= l.min && count <= l.max) || PYRAMID_LEVELS[0];

export default function AdminReferralPanel() {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);

  const { data: allReferrals = [], isLoading } = useQuery({
    queryKey: ['admin-referrals'],
    queryFn: () => base44.asServiceRole.entities.Referral.list('-created_date', 500),
  });

  const { data: allPoints = [] } = useQuery({
    queryKey: ['admin-all-points'],
    queryFn: () => base44.asServiceRole.entities.UserTokenBalance.list('-created_date', 500),
  });

  // Grouper les filleuls par parrain
  const referrerMap = {};
  for (const ref of allReferrals) {
    if (!referrerMap[ref.referrer_email]) {
      referrerMap[ref.referrer_email] = {
        email: ref.referrer_email,
        name: ref.referrer_name || ref.referrer_email,
        referrals: [],
      };
    }
    referrerMap[ref.referrer_email].referrals.push(ref);
  }

  const referrers = Object.values(referrerMap)
    .sort((a, b) => b.referrals.length - a.referrals.length)
    .filter(r =>
      !search ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase())
    );

  const totalReferrals = allReferrals.length;
  const totalReferrers = Object.keys(referrerMap).length;
  const totalPoints = allPoints.reduce((s, p) => s + (p.referral_points || 0), 0);

  const getPoints = (email) => allPoints.find(p => p.user_email === email)?.referral_points || 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
          <Gift className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h2 className="font-bold text-slate-800 text-lg">Parrainage</h2>
          <p className="text-xs text-slate-400">Vue globale du réseau pyramidal</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-orange-50 rounded-xl p-3 text-center border border-orange-100">
          <p className="text-2xl font-black text-orange-600">{totalReferrers}</p>
          <p className="text-xs text-slate-500 mt-0.5">Parrains</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
          <p className="text-2xl font-black text-blue-600">{totalReferrals}</p>
          <p className="text-xs text-slate-500 mt-0.5">Filleuls</p>
        </div>
        <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
          <p className="text-2xl font-black text-green-600">{totalPoints.toLocaleString()}</p>
          <p className="text-xs text-slate-500 mt-0.5">Points actifs</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Rechercher un parrain..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-8 text-slate-400">Chargement...</div>
      ) : referrers.length === 0 ? (
        <div className="text-center py-8 text-slate-400">Aucun parrainage trouvé</div>
      ) : (
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {referrers.map(referrer => {
            const level = getLevel(referrer.referrals.length);
            const pts = getPoints(referrer.email);
            const isOpen = expanded === referrer.email;
            return (
              <div key={referrer.email} className="border border-slate-200 rounded-xl overflow-hidden">
                {/* Parrain row */}
                <button
                  onClick={() => setExpanded(isOpen ? null : referrer.email)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center font-bold text-orange-600 text-sm shrink-0">
                      {(referrer.name)?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 text-sm truncate">{referrer.name}</p>
                      <p className="text-xs text-slate-400 truncate">{referrer.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">{level.label}</span>
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-bold text-slate-700">{referrer.referrals.length} filleul{referrer.referrals.length !== 1 ? 's' : ''}</p>
                      <p className="text-xs text-green-600 font-semibold">{pts.toLocaleString()} pts</p>
                    </div>
                    {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>

                {/* Filleuls */}
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-slate-500 uppercase">Filleuls ({referrer.referrals.length})</p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500">Points/filleul :</span>
                        <span className="font-bold text-orange-600">{level.pointsPerReferral.toLocaleString()} pts</span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      {referrer.referrals.map((ref, i) => (
                        <div key={i} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-slate-100">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-[10px] font-bold text-blue-600 shrink-0">
                              {(ref.referred_name || ref.referred_email)?.[0]?.toUpperCase() || '?'}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-700 truncate">{ref.referred_name || ref.referred_email}</p>
                              <p className="text-[10px] text-slate-400 truncate">{ref.referred_email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                              ref.status === 'rewarded' ? 'bg-green-100 text-green-700' :
                              ref.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>{ref.status}</span>
                            <span className="text-[10px] text-slate-400">{new Date(ref.created_date).toLocaleDateString('fr-FR')}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Points du parrain */}
                    <div className="mt-3 bg-orange-50 rounded-lg px-3 py-2 flex items-center justify-between border border-orange-100">
                      <div className="flex items-center gap-1.5 text-xs text-orange-700">
                        <Coins className="w-3.5 h-3.5" />
                        <span>Points de parrainage accumulés</span>
                      </div>
                      <span className="font-black text-orange-600 text-sm">{pts.toLocaleString()} pts</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}