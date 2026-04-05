import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { ViewCounter, InterestedBadge, BlurredContactPreview, UnlockButton } from './AdAddictionLayer';
import { relativeDate } from './ListingCardShell';

function useCountdown(endTime) {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    const calc = () => {
      const diff = new Date(endTime) - new Date();
      if (diff <= 0) { setTimeLeft('Terminé'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`);
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [endTime]);
  return timeLeft;
}

export default function FlashSaleCard({ sale }) {
  const timeLeft = useCountdown(sale.end_time);
  const isEnded = timeLeft === 'Terminé';
  const [user, setUser] = useState(null);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && sale.id) {
        base44.entities.ChatAccess.filter({ user_email: u.email, item_id: sale.id })
          .then(r => { if (r?.[0]) setUnlocked(true); }).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleUnlock = async () => {
    if (!user) { await base44.auth.redirectToLogin(); return; }
    if (unlocked || isEnded) return;
    try {
      await base44.functions.invoke('consumeCredits', {
        action_code: 'UNLOCK_CONTACT', target_type: 'flash_sale',
        target_id: sale.id,
        idempotency_key: `FLASH_${sale.id}_${user.email}`,
      });
      await base44.entities.ChatAccess.create({
        user_email: user.email, vendor_email: sale.contact_email,
        vendor_name: sale.seller_name || 'Vendeur', item_type: 'product',
        item_id: sale.id, item_name: sale.product_name,
        is_active: true, unlocked_date: new Date().toISOString()
      });
      setUnlocked(true);
    } catch {
      alert("Crédits insuffisants. Rechargez votre portefeuille.");
    }
  };

  return (
    <div className={`bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col ${isEnded ? 'opacity-70 border-gray-200' : 'border-orange-100'}`}>
      {/* Image + compte à rebours */}
      <div className="relative h-40 bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center overflow-hidden">
        {sale.image_url
          ? <img src={sale.image_url} alt={sale.product_name} className="w-full h-full object-cover" />
          : <div className="text-5xl">⚡</div>}
        {sale.discount_percent && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">-{sale.discount_percent}%</div>
        )}
        <div className={`absolute bottom-2 left-2 flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg ${isEnded ? 'bg-gray-800/80 text-gray-300' : 'bg-slate-900/90 text-orange-400'}`}>
          <Clock className="w-3 h-3" /> {timeLeft}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* Header : vendeur · rubrique | date */}
        <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 border-b border-slate-100 pb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-700 truncate">{sale.seller_name || 'Vendeur'}</span>
            <span className="text-slate-300">·</span>
            <span className="bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded font-semibold text-[10px]">
              Rubrique : {sale.category || 'Autre'}
            </span>
          </div>
          <span className="shrink-0">{relativeDate(sale.created_date)}</span>
        </div>

        {/* Titre */}
        <h3 className="font-bold text-slate-800 text-sm line-clamp-2">{sale.product_name}</h3>
        {/* Aperçu */}
        {sale.description && <p className="text-xs text-slate-500 line-clamp-2">{sale.description}</p>}
        {/* Prix */}
        <div className="flex items-center gap-3">
          <span className="text-orange-600 font-black text-base">{sale.sale_price?.toLocaleString('fr-FR')} F</span>
          {sale.original_price && <span className="text-slate-400 text-xs line-through">{sale.original_price?.toLocaleString('fr-FR')} F</span>}
          {sale.stock_remaining && <span className="ml-auto text-[10px] text-slate-400">{sale.stock_remaining} restants</span>}
        </div>

        {/* Social proof */}
        <ViewCounter id={sale.id} createdDate={sale.created_date} />
        <InterestedBadge id={sale.id} />

        {/* Détail & Contact */}
        {unlocked ? (
          <div className="mt-1 p-3 bg-green-50 border border-green-200 rounded-xl space-y-1">
            <p className="text-xs font-bold text-green-700">✅ Détail &amp; Contact débloqués</p>
            {sale.contact_email && <a href={`mailto:${sale.contact_email}`} className="block text-xs text-blue-600 hover:underline truncate">{sale.contact_email}</a>}
          </div>
        ) : (
          <>
            {!isEnded && <BlurredContactPreview email={sale.contact_email} />}
            <UnlockButton onClick={handleUnlock} disabled={isEnded} label={isEnded ? 'Vente terminée' : 'Voir Détail & Contact — 1 crédit'} />
          </>
        )}
      </div>
    </div>
  );
}