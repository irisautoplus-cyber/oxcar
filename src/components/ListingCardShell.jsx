/**
 * Coquille partagée pour TOUTES les annonces.
 * Format : Annonceur · Pays · Rubrique : xxx | date
 * + aperçu bref + section Détail & Contact verrouillée
 */
import { useState } from 'react';
import { Clock, MapPin, Star, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ViewCounter, InterestedBadge, BlurredContactPreview, UnlockButton } from './AdAddictionLayer';
import ReviewSubmitModal from './ReviewSubmitModal';

export function relativeDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const diffDays = Math.floor((new Date() - d) / 86400000);
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  return formatDistanceToNow(d, { addSuffix: true, locale: fr });
}

/**
 * Props:
 * - id, createdDate
 * - annonceur, pays, rubriqueLabel, rubriqueClass
 * - title, titleBadge (node)
 * - description
 * - metaInfo (node) — prix, budget, durée...
 * - imageUrl
 * - unlocked, onUnlock
 * - unlockedContent (node) — email, phone...
 * - contactEmail, contactPhone (pour le preview flouté)
 * - children (extras avant le bouton)
 */
export default function ListingCardShell({
  id, createdDate,
  annonceur, pays, rubriqueLabel, rubriqueClass = 'bg-slate-100 text-slate-600',
  title, titleBadge,
  description,
  metaInfo,
  imageUrl,
  unlocked, onUnlock,
  unlockedContent,
  contactEmail, contactPhone,
  itemType = 'product',
  children,
}) {
  const [showReviewModal, setShowReviewModal] = useState(false);

  const { data: reviews = [], refetch } = useQuery({
    queryKey: ['reviews-card', itemType, id],
    queryFn: () => base44.entities.Review.filter({ item_type: itemType, item_id: id, status: 'approved' }, '-created_date', 3),
    enabled: !!id,
  });

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      {/* Image optionnelle */}
      {imageUrl && (
        <div className="h-36 overflow-hidden">
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* ── HEADER ── Annonceur · Pays · Rubrique | date */}
        <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 border-b border-slate-100 pb-2">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <span className="font-semibold text-slate-700 truncate">{annonceur || 'Annonceur'}</span>
            {pays && (
              <>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-0.5">
                  <MapPin className="w-2.5 h-2.5" />{pays}
                </span>
              </>
            )}
            <span className="text-slate-300">·</span>
            <span className={`px-1.5 py-0.5 rounded font-semibold text-[10px] ${rubriqueClass}`}>
              Rubrique : {rubriqueLabel || 'Autre'}
            </span>
          </div>
          <span className="flex items-center gap-1 shrink-0 whitespace-nowrap">
            <Clock className="w-2.5 h-2.5" />
            {relativeDate(createdDate)}
          </span>
        </div>

        {/* ── TITRE ── */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-slate-800 text-sm leading-snug flex-1 line-clamp-2">{title}</h3>
          {titleBadge}
        </div>

        {/* ── APERÇU BREF ── */}
        {description && (
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{description}</p>
        )}

        {/* ── META (prix, budget, durée…) ── */}
        {metaInfo}

        {/* ── EXTRAS (slots libres) ── */}
        {children}

        {/* ── SOCIAL PROOF ── */}
        <div className="flex items-center justify-between gap-2">
          <ViewCounter id={id} createdDate={createdDate} />
        </div>
        <InterestedBadge id={id} />

        {/* ── DÉTAIL & CONTACT ── */}
        {unlocked ? (
          <div className="mt-1 p-3 bg-green-50 border border-green-200 rounded-xl space-y-1.5">
            <p className="text-xs font-bold text-green-700">✅ Détail &amp; Contact débloqués</p>
            {unlockedContent}
          </div>
        ) : (
          <>
            <BlurredContactPreview email={contactEmail} phone={contactPhone} />
            <UnlockButton onClick={onUnlock} />
          </>
        )}

        {/* ── AVIS ── */}
        <div className="border-t border-slate-100 pt-3 mt-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">Avis</span>
              {avgRating && (
                <span className="flex items-center gap-1 text-xs text-orange-500 font-bold">
                  <Star className="w-3 h-3 fill-orange-400 text-orange-400" />{avgRating}
                  <span className="text-slate-400 font-normal">({reviews.length})</span>
                </span>
              )}
            </div>
            <button
              onClick={() => setShowReviewModal(true)}
              className="flex items-center gap-1 text-[11px] font-semibold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-2 py-1 rounded-lg transition-colors"
            >
              <MessageSquare className="w-3 h-3" /> Donner mon avis
            </button>
          </div>
          {reviews.length > 0 ? (
            <div className="space-y-1.5">
              {reviews.slice(0, 2).map(r => (
                <div key={r.id} className="flex items-start gap-2 bg-slate-50 rounded-lg p-2">
                  <div className="flex shrink-0 mt-0.5">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} className={`w-3 h-3 ${s <= r.rating ? 'fill-orange-400 text-orange-400' : 'text-slate-200'}`} />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2 flex-1">{r.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-slate-400 italic">Aucun avis · Soyez le premier !</p>
          )}
        </div>
      </div>

      {showReviewModal && (
        <ReviewSubmitModal
          itemType={itemType}
          itemId={id}
          itemName={title}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => { refetch(); setShowReviewModal(false); }}
        />
      )}
    </div>
  );
}