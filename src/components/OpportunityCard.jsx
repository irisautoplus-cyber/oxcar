import { useState, useEffect } from 'react';
import { AlertCircle, Tag, Calendar } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ListingCardShell from './ListingCardShell';
import StartChatButton from './StartChatButton';

const typeConfig = {
  achat_groupé: { label: 'Achat Groupé', emoji: '🛒', cls: 'bg-blue-100 text-blue-700' },
  partenariat: { label: 'Partenariat', emoji: '🤝', cls: 'bg-purple-100 text-purple-700' },
  franchise: { label: 'Franchise', emoji: '🏪', cls: 'bg-green-100 text-green-700' },
  investissement: { label: 'Investissement', emoji: '💰', cls: 'bg-yellow-100 text-yellow-700' },
  emploi: { label: 'Emploi', emoji: '💼', cls: 'bg-indigo-100 text-indigo-700' },
  autre: { label: 'Autre', emoji: '📌', cls: 'bg-gray-100 text-gray-700' },
};

export default function OpportunityCard({ opportunity }) {
  const [user, setUser] = useState(null);
  const [unlocked, setUnlocked] = useState(false);
  const type = typeConfig[opportunity.type] || typeConfig['autre'];

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && opportunity.id) {
        base44.entities.ChatAccess.filter({ user_email: u.email, item_id: opportunity.id })
          .then(r => { if (r?.[0]) setUnlocked(true); }).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleUnlock = async () => {
    if (!user) { await base44.auth.redirectToLogin(); return; }
    if (unlocked) return;
    try {
      await base44.functions.invoke('consumeCredits', {
        action_code: 'UNLOCK_CONTACT', target_type: 'opportunity',
        target_id: opportunity.id,
        idempotency_key: `OPP_${opportunity.id}_${user.email}`,
      });
      await base44.entities.ChatAccess.create({
        user_email: user.email, vendor_email: opportunity.contact_email,
        vendor_name: opportunity.contact_name || 'Annonceur',
        item_type: 'product', item_id: opportunity.id,
        item_name: opportunity.title, is_active: true,
        unlocked_date: new Date().toISOString()
      });
      setUnlocked(true);
    } catch {
      alert("Crédits insuffisants. Rechargez votre portefeuille.");
    }
  };

  return (
    <ListingCardShell
      id={opportunity.id} createdDate={opportunity.created_date}
      annonceur={opportunity.contact_name} pays={opportunity.location}
      rubriqueLabel={`${type.emoji} ${type.label}`}
      rubriqueClass={type.cls}
      title={opportunity.title}
      titleBadge={opportunity.is_urgent && (
        <span className="flex items-center gap-1 text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full shrink-0">
          <AlertCircle className="w-3 h-3" /> Urgent
        </span>
      )}
      description={opportunity.description}
      metaInfo={
        <div className="flex flex-col gap-1">
          {opportunity.budget && (
            <div className="flex items-center gap-1 text-xs font-bold text-orange-600">
              <Tag className="w-3 h-3" />{opportunity.budget?.toLocaleString('fr-FR')} FCFA
            </div>
          )}
          {opportunity.deadline && (
            <div className="flex items-center gap-1 text-[10px] text-slate-400">
              <Calendar className="w-3 h-3" />Jusqu'au {new Date(opportunity.deadline).toLocaleDateString('fr-FR')}
            </div>
          )}
        </div>
      }
      itemType="product"
      unlocked={unlocked} onUnlock={handleUnlock}
      contactEmail={opportunity.contact_email}
      unlockedContent={
        <>
          <a href={`mailto:${opportunity.contact_email}`} className="block text-xs text-blue-600 hover:underline truncate">{opportunity.contact_email}</a>
          <StartChatButton targetEmail={opportunity.contact_email} targetName={opportunity.contact_name} contextLabel={`Opportunité : ${opportunity.title}`} className="mt-1" />
        </>
      }
    />
  );
}