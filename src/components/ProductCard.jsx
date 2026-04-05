import { useState, useEffect } from 'react';
import { Star, Truck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCreditsCheck } from '@/hooks/useCreditsCheck';
import CreditsConfirmModal from './CreditsConfirmModal';
import PremiumBadge from './PremiumBadge';
import ListingCardShell from './ListingCardShell';
import StartChatButton from './StartChatButton';

export default function ProductCard({ product, compact = false }) {
  const [wallet, setWallet] = useState(null);
  const [user, setUser] = useState(null);
  const [unlocked, setUnlocked] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { checkAndDeductCredits, loading } = useCreditsCheck();

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && product.id) {
        base44.entities.ChatAccess.filter({ user_email: u.email, item_id: product.id })
          .then(r => { if (r?.[0]) setUnlocked(true); }).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleUnlock = async () => {
    if (!user) { await base44.auth.redirectToLogin(); return; }
    if (unlocked) return;
    const w = await base44.asServiceRole.entities.Wallet.filter({ user_email: user.email }).then(r => r?.[0]);
    setWallet(w);
    setShowModal(true);
  };

  const handleConfirm = async () => {
    const result = await checkAndDeductCredits('contact_vendor', user.email);
    if (result.success) {
      await base44.asServiceRole.entities.ChatAccess.create({
        user_email: user.email, vendor_email: product.contact_email,
        vendor_name: product.seller_name, item_type: 'product',
        item_id: product.id, item_name: product.name,
        is_active: true, unlocked_date: new Date().toISOString()
      });
      setUnlocked(true);
      setShowModal(false);
    }
  };

  if (compact) return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {product.image_url && <div className="h-28 overflow-hidden"><img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /></div>}
      <div className="p-3">
        <p className="text-[10px] text-slate-400 truncate">{product.seller_location}</p>
        <h3 className="font-bold text-slate-800 text-sm line-clamp-1 mt-0.5">{product.name}</h3>
        <p className="text-orange-600 font-black text-sm mt-1">{product.price?.toLocaleString('fr-FR')} F</p>
      </div>
    </div>
  );

  return (
    <>
      <ListingCardShell
        id={product.id} createdDate={product.created_date}
        annonceur={product.seller_name} pays={product.seller_location}
        rubriqueLabel={product.category || 'Autre'}
        rubriqueClass="bg-slate-100 text-slate-600"
        title={product.name}
        titleBadge={<PremiumBadge userEmail={product.contact_email} showText={false} />}
        description={product.description}
        imageUrl={product.image_url}
        metaInfo={
          <div className="flex items-center gap-3">
            <span className="text-orange-600 font-black text-base">{product.price?.toLocaleString('fr-FR')} F</span>
            {product.delivery_available && <span className="flex items-center gap-1 text-[10px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded"><Truck className="w-3 h-3" /> Livraison</span>}
            {product.rating && <span className="flex items-center gap-1 text-[10px] text-slate-500 ml-auto"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />{product.rating}</span>}
          </div>
        }
        itemType="product"
        unlocked={unlocked} onUnlock={handleUnlock}
        contactEmail={product.contact_email}
        unlockedContent={
          <>
            <a href={`mailto:${product.contact_email}`} className="block text-xs text-blue-600 hover:underline truncate">{product.contact_email}</a>
            <StartChatButton targetEmail={product.contact_email} targetName={product.seller_name} contextLabel={`Produit : ${product.name}`} className="mt-1" />
          </>
        }
      />
      {showModal && wallet && (
        <CreditsConfirmModal
          actionType="contact_vendor" cost={2} currentBalance={wallet.balance}
          onConfirm={handleConfirm} onCancel={() => setShowModal(false)}
          loading={loading} insufficient={wallet.balance < 2}
        />
      )}
    </>
  );
}