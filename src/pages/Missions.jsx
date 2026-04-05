import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Briefcase, Clock, DollarSign, Plus, Search, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MissionCard from '../components/MissionCard';
import AddMissionModal from '../components/AddMissionModal';

const CATEGORIES = [
  { key: 'all', label: '📌 Toutes' },
  { key: 'ménage', label: '🧹 Ménage' },
  { key: 'courses', label: '🛒 Courses' },
  { key: 'déménagement', label: '📦 Déménagement' },
  { key: 'bricolage', label: '🔨 Bricolage' },
  { key: 'babysitting', label: '👶 Babysitting' },
  { key: 'jardinage', label: '🌱 Jardinage' },
  { key: 'informatique', label: '💻 Informatique' },
  { key: 'livraison', label: '🚚 Livraison' },
];

export default function Missions() {
  const [user, setUser] = useState(null);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: missions = [] } = useQuery({
    queryKey: ['missions', category],
    queryFn: () => category === 'all'
      ? base44.entities.Mission.filter({ status: 'available' }, '-created_date', 100)
      : base44.entities.Mission.filter({ category, status: 'available' }, '-created_date', 100)
  });

  const { data: myMissions = [] } = useQuery({
    queryKey: ['my-missions', user?.email],
    queryFn: () => user 
      ? base44.entities.MissionAcceptance.filter({ worker_email: user.email }, '-created_date', 20)
      : [],
    enabled: !!user,
  });

  const filtered = missions.filter(m =>
    (!search || m.title?.toLowerCase().includes(search.toLowerCase())) &&
    (!location || m.location?.toLowerCase().includes(location.toLowerCase()))
  );

  const handleAccept = async (mission) => {
    if (!user) {
      await base44.auth.redirectToLogin();
      return;
    }

    await base44.entities.MissionAcceptance.create({
      mission_id: mission.id,
      worker_email: user.email,
      worker_name: user.full_name,
      accepted_date: new Date().toISOString(),
      status: 'accepted',
    });

    await base44.entities.Mission.update(mission.id, {
      status: 'assigned',
      accepted_by: user.email,
    });

    queryClient.invalidateQueries({ queryKey: ['missions'] });
    queryClient.invalidateQueries({ queryKey: ['my-missions'] });
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2 flex items-center gap-2">
          <Briefcase className="w-8 h-8 text-orange-500" /> Missions Locales
        </h1>
        <p className="text-slate-600">Trouvez des tâches à accomplir près de chez vous et gagnez de l'argent</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-700 font-semibold mb-1">Missions disponibles</p>
          <p className="text-2xl font-black text-blue-600">{missions.length}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm text-green-700 font-semibold mb-1">Mes missions acceptées</p>
          <p className="text-2xl font-black text-green-600">{myMissions.filter(m => m.status !== 'completed').length}</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
          <p className="text-sm text-purple-700 font-semibold mb-1">Missions complétées</p>
          <p className="text-2xl font-black text-purple-600">{myMissions.filter(m => m.status === 'completed').length}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Rechercher une mission..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Localisation..."
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  category === key
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}>
                {label}
              </button>
            ))}
          </div>

          <Button
            onClick={() => {
              if (!user) base44.auth.redirectToLogin();
              else setShowAdd(true);
            }}
            className="w-full bg-orange-500 hover:bg-orange-600">
            <Plus className="w-4 h-4 mr-2" /> Poster une mission
          </Button>
        </div>
      </div>

      {/* Missions Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(mission => (
            <MissionCard
              key={mission.id}
              mission={mission}
              onAccept={handleAccept}
              isAccepted={myMissions.some(m => m.mission_id === mission.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Aucune mission trouvée</h2>
          <p className="text-slate-600 mb-6">Réessayez avec d'autres critères de recherche</p>
        </div>
      )}

      {/* Add Mission Modal */}
      {showAdd && (
        <AddMissionModal
          onClose={() => {
            setShowAdd(false);
            queryClient.invalidateQueries({ queryKey: ['missions'] });
          }}
        />
      )}
    </div>
  );
}