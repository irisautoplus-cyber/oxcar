import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Zap, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FlashSaleCard from '../components/FlashSaleCard';
import AddFlashSaleModal from '../components/AddFlashSaleModal';
import FlashSaleAdBanner from '../components/FlashSaleAdBanner';
import AINotificationBanner from '../components/AINotificationBanner';

const CATEGORIES = ['Tous', 'électronique', 'mode', 'alimentation', 'maison', 'beauté', 'sport', 'autre'];

export default function FlashSales() {
   const [showAdd, setShowAdd] = useState(false);
   const [category, setCategory] = useState('Tous');
   const [dismissedNotif, setDismissedNotif] = useState(false);
   const [user, setUser] = useState(null);

   useEffect(() => {
     const getUser = async () => {
       try {
         const currentUser = await base44.auth.me();
         setUser(currentUser);
       } catch {
         setUser(null);
       }
     };
     getUser();
   }, []);

   const { data: sales = [], refetch } = useQuery({
     queryKey: ['flash-sales', category],
     queryFn: () => category === 'Tous'
       ? base44.asServiceRole.entities.FlashSale.list('-created_date', 50)
       : base44.asServiceRole.entities.FlashSale.filter({ category }, '-created_date', 50)
   });

  // Compter les nouvelles ventes flash (créées dans la dernière heure)
  const newFlashSalesCount = sales.filter(sale => {
    const createdTime = new Date(sale.created_date).getTime();
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    return createdTime > oneHourAgo;
  }).length;

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Zap className="w-6 h-6 text-orange-500" /> Ventes Flash
        </h1>
        <Button 
          onClick={async () => {
            if (!user) await base44.auth.redirectToLogin();
            else setShowAdd(true);
          }} 
          className="bg-orange-500 hover:bg-orange-600"
        >
          <Plus className="w-4 h-4 mr-2" /> Créer une vente
        </Button>
      </div>

      {!dismissedNotif && newFlashSalesCount > 0 && (
        <AINotificationBanner 
          type="flash" 
          count={newFlashSalesCount}
          onDismiss={() => setDismissedNotif(true)}
        />
      )}

      <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 mb-6 text-sm text-orange-700">
        ⚡ Les ventes flash sont des offres à durée limitée. Profitez des meilleures remises avant qu'elles n'expirent !
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              category === cat ? 'bg-orange-500 text-white' : 'bg-white text-slate-600 border border-gray-200 hover:border-orange-300'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {sales.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sales.map((sale, i) => (
            <>
              <FlashSaleCard key={sale.id} sale={sale} />
              {(i + 1) % 4 === 0 && <FlashSaleAdBanner key={`ad-${i}`} index={Math.floor(i / 4)} />}
            </>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-slate-400">
          <Zap className="w-14 h-14 mx-auto mb-4 text-orange-300" />
          <p className="text-lg font-medium">Aucune vente flash pour le moment</p>
          <p className="text-sm mt-1">Soyez le premier à proposer une offre flash !</p>
          <Button 
            onClick={async () => {
              if (!user) await base44.auth.redirectToLogin();
              else setShowAdd(true);
            }} 
            className="mt-4 bg-orange-500 hover:bg-orange-600"
          >
            <Plus className="w-4 h-4 mr-2" /> Créer une vente flash
          </Button>
        </div>
      )}

      {showAdd && <AddFlashSaleModal onClose={() => { setShowAdd(false); refetch(); }} />}
    </div>
  );
}