import { useState, useEffect } from 'react';
import { Clock, Calendar, DollarSign } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ListingCardShell from './ListingCardShell';
import StartChatButton from './StartChatButton';

export default function MissionCard({ mission }) {
  const [user, setUser] = useState(null);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && mission.id) {
        base44.entities.ChatAccess.filter({ user_email: u.email, item_id: mission.id })
          .then(r => { if (r?.[0]) setUnlocked(true); }).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleUnlock = async () => {
    if (!user) { await base44.auth.redirectToLogin(); return; }
    if (unlocked) return;
    try {
      await base44.functions.invoke('consumeCredits', {
        action_code: 'UNLOCK_CONTACT', target_type: 'mission',
        target_id: mission.id,
        idempotency_key: `MISSION_${mission.id}_${user.email}`,
      });
      await base44.entities.ChatAccess.create({
        user_email: user.email, vendor_email: mission.client_email,
        vendor_name: mission.client_name || 'Donneur de mission',
        item_type: 'product', item_id: mission.id,
        item_name: mission.title, is_active: true,
        unlocked_date: new Date().toISOString()
      });
      setUnlocked(true);
    } catch {
      alert("Crédits insuffisants. Rechargez votre portefeuille.");
    }
  };

  return (
    <ListingCardShell
      id={mission.id} createdDate={mission.created_date}
      annonceur={mission.client_name || 'Donneur de mission'} pays={mission.location}
      rubriqueLabel={mission.category?.replace(/_/g, ' ') || 'Mission'}
      rubriqueClass="bg-blue-100 text-blue-700"
      title={mission.title}
      titleBadge={
        <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold shrink-0">Disponible</span>
      }
      description={mission.description}
      metaInfo={
        <div className="flex flex-col gap-1">
          {mission.reward && (
            <div className="flex items-center gap-1 text-sm font-black text-green-600">
              <DollarSign className="w-3.5 h-3.5" />
              {mission.reward?.toLocaleString('fr-FR')} FCFA
            </div>
          )}
          <div className="flex items-center gap-3 text-[10px] text-slate-400">
            {mission.duration_hours && (
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{mission.duration_hours}h estimées</span>
            )}
            {mission.deadline && (
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Avant le {new Date(mission.deadline).toLocaleDateString('fr-FR')}</span>
            )}
          </div>
        </div>
      }
      itemType="product"
      unlocked={unlocked} onUnlock={handleUnlock}
      contactEmail={mission.client_email} contactPhone={mission.client_phone}
      unlockedContent={
        <>
          {mission.client_name && <p className="text-xs font-medium text-slate-700">{mission.client_name}</p>}
          {mission.client_email && <a href={`mailto:${mission.client_email}`} className="block text-xs text-blue-600 hover:underline truncate">{mission.client_email}</a>}
          {mission.client_phone && <a href={`tel:${mission.client_phone}`} className="block text-xs text-blue-600 hover:underline">{mission.client_phone}</a>}
          <StartChatButton targetEmail={mission.client_email} targetName={mission.client_name} contextLabel={`Mission : ${mission.title}`} className="mt-1" />
        </>
      }
    />
  );
}