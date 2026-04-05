import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCreditsCheck } from '@/hooks/useCreditsCheck';
import CreditsConfirmModal from './CreditsConfirmModal';
import PremiumBadge from './PremiumBadge';
import ListingCardShell from './ListingCardShell';
import StartChatButton from './StartChatButton';

const categoryEmojis = {
  livraison:'🚚', plomberie:'🔩', électricité:'⚡', informatique:'💻',
  menuiserie:'🪚', peinture:'🖌️', climatisation:'❄️', mécanique_auto:'🔧',
  mécanique_moto:'🏍️', coiffure:'💇', beauté_ongles:'💅', massage:'💆',
  ménage_nettoyage:'🧹', baby_sitting:'👶', cuisine_domicile:'👨‍🍳',
  graphisme:'🎨', photographie:'📷', vidéo:'🎬', marketing_digital:'📱',
  développement_web:'💻', comptabilité:'📊', cours_soutien:'📚',
  jardinage:'🌿', sécurité:'🔐', autre:'⚙️',
};

const availConfig = {
  disponible: { label: 'Disponible', cls: 'text-green-600 bg-green-50' },
  occupé: { label: 'Occupé', cls: 'text-red-600 bg-red-50' },
  sur_rendez_vous: { label: 'Sur RDV', cls: 'text-blue-600 bg-blue-50' },
};

export default function ServiceCard({ service }) {
  const [wallet, setWallet] = useState(null);
  const [user, setUser] = useState(null);
  const [unlocked, setUnlocked] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { checkAndDeductCredits, loading } = useCreditsCheck();
  const avail = availConfig[service.availability] || availConfig['sur_rendez_vous'];
  const emoji = categoryEmojis[service.category] || '⚙️';

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && service.id) {
        base44.entities.ChatAccess.filter({ user_email: u.email, item_id: service.id })
          .then(r => { if (r?.[0]) setUnlocked(true); }).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleUnlock = async () => {
    if (!user) { await base44.auth.redirectToLogin(); return; }
    if (unlocked) return;
    const w = await base44.entities.Wallet.filter({ user_email: user.email }).then(r => r?.[0]);
    setWallet(w);
    setShowModal(true);
  };

  const handleConfirm = async () => {
    const result = await checkAndDeductCredits('contact_vendor', user.email);
    if (result.success) {
      await base44.entities.ChatAccess.create({
        user_email: user.email, vendor_email: service.contact_email,
        vendor_name: service.provider_name, item_type: 'service',
        item_id: service.id, item_name: service.name,
        is_active: true, unlocked_date: new Date().toISOString()
      });
      setUnlocked(true);
      setShowModal(false);
    }
  };

  return (
    <>
      <ListingCardShell
        id={service.id} createdDate={service.created_date}
        annonceur={service.provider_name} pays={service.provider_location}
        rubriqueLabel={`${emoji} ${service.category || 'Autre'}`}
        rubriqueClass="bg-orange-50 text-orange-600"
        title={service.name}
        titleBadge={
          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${avail.cls}`}>{avail.label}</span>
            <PremiumBadge userEmail={service.contact_email} showText={false} />
          </div>
        }
        description={service.description}
        metaInfo={
          <div className="flex items-center justify-between">
            <span className="text-orange-600 font-black text-base">
              {service.price_min?.toLocaleString('fr-FR')}
              {service.price_max ? ` – ${service.price_max?.toLocaleString('fr-FR')}` : ''} F
            </span>
            {service.rating && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />{service.rating}
              </div>
            )}
          </div>
        }
        itemType="service"
        unlocked={unlocked} onUnlock={handleUnlock}
        contactEmail={service.contact_email} contactPhone={service.contact_phone}
        unlockedContent={
          <>
            {service.contact_email && <a href={`mailto:${service.contact_email}`} className="block text-xs text-blue-600 hover:underline truncate">{service.contact_email}</a>}
            {service.contact_phone && <a href={`tel:${service.contact_phone}`} className="block text-xs text-blue-600 hover:underline">{service.contact_phone}</a>}
            <StartChatButton targetEmail={service.contact_email} targetName={service.provider_name} contextLabel={`Service : ${service.name}`} className="mt-1" />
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