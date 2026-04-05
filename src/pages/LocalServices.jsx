import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Wrench, Search, MapPin, Plus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ServiceCard from '../components/ServiceCard';
import AddServiceModal from '../components/AddServiceModal';

const SERVICE_CATEGORIES = [
  { key: 'plomberie', label: '🔧 Plomberie' },
  { key: 'electricite', label: '⚡ Électricité' },
  { key: 'coiffure', label: '✂️ Coiffure' },
  { key: 'depannage', label: '🚗 Dépannage' },
  { key: 'menage', label: '🧹 Ménage' },
  { key: 'autre', label: '📌 Autre' },
];

export default function LocalServices() {
  const [showAdd, setShowAdd] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('Tous');
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const { user } = useAuth();

  const { data: services = [], refetch } = useQuery({
    queryKey: ['services', categoryFilter],
    queryFn: () => categoryFilter === 'Tous'
      ? base44.entities.Service.list('-created_date', 100)
      : base44.entities.Service.filter({ category: categoryFilter }, '-created_date', 100)
  });

  const filtered = services.filter(s =>
    (!search || s.name?.toLowerCase().includes(search.toLowerCase()) || s.description?.toLowerCase().includes(search.toLowerCase())) &&
    (!location || s.intervention_zone?.toLowerCase().includes(location.toLowerCase()))
  );

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Wrench className="w-6 h-6 text-orange-500" /> Services Locaux
        </h1>
        <Button
          onClick={async () => {
            if (!user) await base44.auth.redirectToLogin();
            else setShowAdd(true);
          }}
          className="bg-orange-500 hover:bg-orange-600">
          <Plus className="w-4 h-4 mr-2" /> Proposer un service
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="space-y-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Rechercher un service..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Zone d'intervention..."
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {SERVICE_CATEGORIES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setCategoryFilter(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                categoryFilter === key
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-slate-600 border border-gray-200 hover:border-orange-300'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(service => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-slate-400">
          <Wrench className="w-14 h-14 mx-auto mb-4 text-orange-300" />
          <p className="text-lg font-medium">Aucun service trouvé</p>
          <p className="text-sm mt-1">Soyez le premier à proposer un service dans votre zone !</p>
          <Button
            onClick={async () => {
              if (!user) await base44.auth.redirectToLogin();
              else setShowAdd(true);
            }}
            className="mt-4 bg-orange-500 hover:bg-orange-600">
            <Plus className="w-4 h-4 mr-2" /> Proposer un service
          </Button>
        </div>
      )}

      {showAdd && <AddServiceModal onClose={() => { setShowAdd(false); refetch(); }} />}
    </div>
  );
}