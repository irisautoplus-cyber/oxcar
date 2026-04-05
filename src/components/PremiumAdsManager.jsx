import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PromoBanner from './PromoBanner';
import PromoModal from './PromoModal';

export default function PremiumAdsManager() {
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);

  // Fetch tous les produits/services des vendeurs premium
  const { data: premiumAds = [] } = useQuery({
    queryKey: ['premium-ads'],
    queryFn: async () => {
      const [products, services, sales] = await Promise.all([
        base44.entities.Product.list('-created_date', 100),
        base44.entities.Service.list('-created_date', 100),
        base44.entities.FlashSale.list('-created_date', 100),
      ]);

      // Filtre vendeurs premium
      const filterPremium = async (items) => {
        const result = [];
        for (const item of items) {
          const email = item.contact_email || item.seller_name;
          const subs = await base44.entities.UserSubscription.filter({
            user_email: email,
            status: 'active',
          });
          if (subs?.[0]) result.push({ ...item, type: 'product' });
        }
        return result;
      };

      const premiumItems = await filterPremium([...products, ...services, ...sales]);
      return premiumItems.slice(0, 10); // Max 10 pubs
    },
    refetchInterval: 30000, // Refresh toutes les 30 sec
  });

  const currentAd = premiumAds[currentAdIndex];

  // Rotation toutes les 5 min
  useEffect(() => {
    if (premiumAds.length === 0) return;

    const rotationTimer = setInterval(() => {
      setCurrentAdIndex((i) => (i + 1) % premiumAds.length);
      setBannerVisible(true);
      setShowModal(false);
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(rotationTimer);
  }, [premiumAds.length]);

  // Afficher modal après 2 sec du changement de pub
  useEffect(() => {
    if (!premiumAds.length || !bannerVisible) return;
    const modalTimer = setTimeout(() => setShowModal(true), 2000);
    return () => clearTimeout(modalTimer);
  }, [currentAdIndex, premiumAds.length, bannerVisible]);

  if (!currentAd) return null;

  return (
    <>
      <PromoBanner ad={currentAd} onClose={() => setBannerVisible(false)} />
      <PromoModal ad={currentAd} open={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}