import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Wrench, Plus, Search, MapPin, Truck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ServiceCard from '../components/ServiceCard';
import AddServiceModal from '../components/AddServiceModal';

const CATEGORIES = ['Tous', 'livraison', 'gastronomie', 'restaurant', 'plomberie', 'électricité', 'climatisation', 'informatique_réparation', 'électronique_réparation', 'ménage_nettoyage', 'autre'];

export default function Services() {
  const [showAdd, setShowAdd] = useState(false);
  const [category, setCategory] = useState('Tous');
  const [search, setSearch] = useState('');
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

  const { data: services = [], refetch } = useQuery({
    queryKey: ['services', category],
    queryFn: () => category === 'Tous'
      ? base44.entities.Service.list('-created_date', 100)
      : base44.entities.Service.filter({ category }, '-created_date', 100)
  });

  const filtered = services.filter(s =>
    !search || s.name?.toLowerCase().includes(search.toLowerCase()) || s.provider_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Wrench className="w-6 h-6 text-purple-500" /> Services
        </h1>
        <Button 
          onClick={async () => {
            if (!user) await base44.auth.redirectToLogin();
            else setShowAdd(true);
          }} 
          className="bg-orange-500 hover:bg-orange-600"
        >
          <Plus className="w-4 h-4 mr-2" /> Proposer un service
        </Button>
      </div>

      <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 flex items-center gap-3 mb-6">
        <MapPin className="w-5 h-5 text-orange-500 shrink-0" />
        <p className="text-sm text-orange-700">La géolocalisation est active. Les prestataires près de vous apparaissent en premier.</p>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-6 mb-6 flex items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-blue-900 mb-1">Transporteurs & Prestataires</h3>
            <p className="text-sm text-blue-700">Rejoignez OptiMarket et proposez vos services! Gagnez des crédits et élargissez votre clientèle.</p>
          </div>
        </div>
        <Button 
          onClick={async () => {
            if (!user) await base44.auth.redirectToLogin();
            else setShowAdd(true);
          }} 
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          S'inscrire
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input placeholder="Rechercher un service ou prestataire..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              category === cat ? 'bg-purple-500 text-white' : 'bg-white text-slate-600 border border-gray-200 hover:border-purple-300'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(service => <ServiceCard key={service.id} service={service} />)}
        </div>
      ) : (
        <div className="text-center py-16 text-slate-400">
          <Wrench className="w-14 h-14 mx-auto mb-4 text-purple-300" />
          <p className="text-lg font-medium">Aucun service trouvé</p>
          <p className="text-sm mt-1">Soyez le premier à proposer vos services !</p>
          <Button 
            onClick={async () => {
              if (!user) await base44.auth.redirectToLogin();
              else setShowAdd(true);
            }} 
            className="mt-4 bg-orange-500 hover:bg-orange-600"
          >
            <Plus className="w-4 h-4 mr-2" /> Proposer un service
          </Button>
        </div>
      )}

      {showAdd && <AddServiceModal onClose={() => { setShowAdd(false); refetch(); }} />}
    </div>
  );
}