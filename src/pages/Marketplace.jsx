import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, Plus, Zap, Truck, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import ProductCard from '../components/ProductCard';

import AddProductModal from '../components/AddProductModal';
import AINotificationBanner from '../components/AINotificationBanner';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const CATEGORIES = ['Tous', 'électronique', 'mode', 'alimentation', 'maison', 'beauté', 'sport', 'autre'];

export default function Marketplace() {
   const [search, setSearch] = useState('');
   const [category, setCategory] = useState('Tous');
   const [showAdd, setShowAdd] = useState(false);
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

   const { data: products = [], refetch } = useQuery({
      queryKey: ['products', category],
      queryFn: () => category === 'Tous'
        ? base44.asServiceRole.entities.Product.list('-created_date', 100)
        : base44.asServiceRole.entities.Product.filter({ category }, '-created_date', 100)
    });



    const { data: taxiRequests = [] } = useQuery({
      queryKey: ['taxi-requests'],
      queryFn: () => base44.asServiceRole.entities.TaxiRequest.filter({ status: 'en_attente' }, '-created_date', 3)
    });

  // Compter les nouveaux produits (créés dans la dernière heure)
  const newProductsCount = products.filter(p => {
    const createdTime = new Date(p.created_date).getTime();
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    return createdTime > oneHourAgo;
  }).length;

  const filtered = products.filter(p =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.seller_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 space-y-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Marketplace OXCAR</h1>
      </div>

      {/* Produits */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            📦 Produits
          </h2>
          <Button 
            onClick={async () => {
              if (!user) await base44.auth.redirectToLogin();
              else setShowAdd(true);
            }} 
            className="bg-orange-500 hover:bg-orange-600"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" /> Vendre
          </Button>
        </div>

        {!dismissedNotif && newProductsCount > 0 && (
          <AINotificationBanner 
            type="product" 
            count={newProductsCount}
            onDismiss={() => setDismissedNotif(true)}
          />
        )}

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Rechercher un produit..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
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
              {cat}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <>
            <p className="text-sm text-slate-500 mb-4">{filtered.length} produit{filtered.length > 1 ? 's' : ''}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filtered.map(product => <ProductCard key={product.id} product={product} />)}
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <p className="text-lg font-medium">Aucun produit trouvé</p>
          </div>
        )}
      </section>

      {/* Livraison */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Truck className="w-5 h-5 text-green-500" /> Demandes de Livraison
          </h2>
          <Link to="/transport" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
            Voir tout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {taxiRequests.length > 0 ? (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
            }}
          >
            {taxiRequests.map(req => (
              <motion.div key={req.id} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Truck className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 text-sm truncate">{req.client_name}</h3>
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full inline-block mt-1">
                        En attente
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5 mb-3">
                    <p className="text-xs text-slate-600"><strong>Départ:</strong> {req.pickup_address}</p>
                    <p className="text-xs text-slate-600"><strong>Destination:</strong> {req.dropoff_address}</p>
                    <p className="text-sm font-bold text-orange-500 mt-2">{req.estimated_price?.toLocaleString('fr-FR')} F</p>
                  </div>
                  <Button size="sm" className="w-full bg-green-500 hover:bg-green-600" onClick={() => window.location.href = `/transport`}>
                    Accepter la course
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-8 text-slate-400">
            <Truck className="w-10 h-10 mx-auto mb-2 text-green-300" />
            <p className="font-medium">Aucune demande de livraison</p>
          </div>
        )}
      </section>

      {showAdd && <AddProductModal onClose={() => { setShowAdd(false); refetch(); }} />}
    </div>
  );
}