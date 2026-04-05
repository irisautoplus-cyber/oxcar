import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { TrendingUp, Plus, Search, AlertCircle, CheckSquare, MapPin, Clock, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import OpportunityCard from '../components/OpportunityCard';
import AddOpportunityModal from '../components/AddOpportunityModal';

import { motion } from 'framer-motion';

import AINotificationBanner from '../components/AINotificationBanner';

const TYPES = [
  { key: 'Tous', label: 'Tous' },
  { key: 'achat_groupé', label: '🛒 Achat Groupé' },
  { key: 'partenariat', label: '🤝 Partenariat' },
  { key: 'franchise', label: '🏪 Franchise' },
  { key: 'investissement', label: '💰 Investissement' },
  { key: 'emploi', label: '💼 Emploi' },
  { key: 'autre', label: '📌 Autre' },
];

export default function Opportunities() {
  const [showAdd, setShowAdd] = useState(false);
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [search, setSearch] = useState('');
  const [dismissedNotif, setDismissedNotif] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('opportunities');

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: opportunities = [], refetch } = useQuery({
    queryKey: ['opportunities', typeFilter],
    queryFn: () => typeFilter === 'Tous'
      ? base44.entities.Opportunity.list('-created_date', 100)
      : base44.entities.Opportunity.filter({ type: typeFilter }, '-created_date', 100)
  });

  const { data: missions = [] } = useQuery({
    queryKey: ['missions'],
    queryFn: () => base44.entities.Mission.filter({ status: 'available' }, '-created_date', 100),
    enabled: !!user,
  });

  // Compter les nouvelles opportunités (créées dans la dernière heure)
  const newOpportunitiesCount = opportunities.filter(o => {
    const createdTime = new Date(o.created_date).getTime();
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    return createdTime > oneHourAgo;
  }).length;

  const filtered = opportunities.filter(o =>
    !search || o.title?.toLowerCase().includes(search.toLowerCase()) || o.description?.toLowerCase().includes(search.toLowerCase())
  );

  // Fetch user subscription for premium access
  const { data: subscription } = useQuery({
    queryKey: ['subscription', user?.email],
    queryFn: () => user ? base44.entities.UserSubscription.filter({ user_email: user.email }).then(s => s?.[0]) : null,
    enabled: !!user,
  });

  const isAdmin = user?.role === 'admin';
  const isPremium = subscription?.status === 'active';

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
         <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
           <TrendingUp className="w-6 h-6 text-green-500" /> Opportunités & Tâches
         </h1>
         {isAdmin && (
           <Button 
             onClick={async () => {
               if (!user) await base44.auth.redirectToLogin();
               else setShowAdd(true);
             }} 
             className="bg-orange-500 hover:bg-orange-600"
           >
             <Plus className="w-4 h-4 mr-2" /> Publier
           </Button>
         )}
       </div>

       {/* Tabs */}
       <div className="flex gap-2 mb-6 border-b border-slate-200">
         <button
           onClick={() => setActiveTab('opportunities')}
           className={`px-4 py-2.5 font-medium border-b-2 transition-colors ${
             activeTab === 'opportunities'
               ? 'border-green-500 text-green-600'
               : 'border-transparent text-slate-600 hover:text-slate-800'
           }`}
         >
           <TrendingUp className="w-4 h-4 inline mr-2" />
           Opportunités
         </button>
         <button
           onClick={() => setActiveTab('missions')}
           className={`px-4 py-2.5 font-medium border-b-2 transition-colors ${
             activeTab === 'missions'
               ? 'border-blue-500 text-blue-600'
               : 'border-transparent text-slate-600 hover:text-slate-800'
           }`}
         >
           <CheckSquare className="w-4 h-4 inline mr-2" />
           Tâches Rémunérées ({missions.length})
         </button>
         <button
           onClick={() => setActiveTab('my-missions')}
           className={`px-4 py-2.5 font-medium border-b-2 transition-colors ${
             activeTab === 'my-missions'
               ? 'border-purple-500 text-purple-600'
               : 'border-transparent text-slate-600 hover:text-slate-800'
           }`}
         >
           <CheckSquare className="w-4 h-4 inline mr-2" />
           MISSIONS DISPONIBLES
         </button>
       </div>

      {activeTab === 'opportunities' && !dismissedNotif && newOpportunitiesCount > 0 && (
         <AINotificationBanner 
           type="opportunity" 
           count={newOpportunitiesCount}
           onDismiss={() => setDismissedNotif(true)}
         />
       )}

      {activeTab === 'opportunities' && (
        <>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Rechercher une opportunité..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {TYPES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTypeFilter(key)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  typeFilter === key ? 'bg-green-500 text-white' : 'bg-white text-slate-600 border border-gray-200 hover:border-green-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}

      {activeTab === 'opportunities' && (
        <>
          {filtered.length > 0 ? (
            typeFilter === 'Tous' ? (
              // Grouped by category
              <div className="space-y-8">
                {TYPES.filter(t => t.key !== 'Tous').map(({ key, label }) => {
                  const items = filtered.filter(o => o.type === key);
                  if (items.length === 0) return null;
                  return (
                    <div key={key}>
                      <div className="flex items-center gap-2 mb-3">
                        <h2 className="text-base font-bold text-slate-700">{label}</h2>
                        <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">{items.length}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {items.map(opp => <OpportunityCard key={opp.id} opportunity={opp} />)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map(opp => <OpportunityCard key={opp.id} opportunity={opp} />)}
              </div>
            )
          ) : (
            <div className="text-center py-16 text-slate-400">
              <TrendingUp className="w-14 h-14 mx-auto mb-4 text-green-300" />
              <p className="text-lg font-medium">Aucune opportunité trouvée</p>
            </div>
          )}
        </>
      )}

      {activeTab === 'my-missions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">MISSIONS DISPONIBLES</h2>
            {user && (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
                  },
                }}
              >
                {missions.length > 0 ? missions.map((task) => (
                  <motion.div
                    key={task.id}
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-purple-100 text-purple-700">
                        À accomplir
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-800 mb-2">{task.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-4">{task.description}</p>

                    <div className="space-y-2 mb-4">
                      {task.location && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin className="w-4 h-4 text-orange-500" />
                          {task.location}
                        </div>
                      )}
                      {task.duration_hours && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Clock className="w-4 h-4 text-blue-500" />
                          {task.duration_hours}h estimées
                        </div>
                      )}
                    </div>

                    <div className="mt-auto pt-4 border-t border-slate-200">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-slate-600">Rémunération</span>
                        <span className="text-2xl font-bold text-green-600">{task.reward?.toLocaleString('fr-FR')} FCFA</span>
                      </div>
                      <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors">
                        CONTACTEZ PAR MESSAGE OU APPEL
                      </button>
                    </div>
                  </motion.div>
                )) : (
                  <div className="col-span-full text-center py-12 text-slate-400">
                    <CheckSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p className="font-medium">Aucune mission acceptée</p>
                    <p className="text-sm text-slate-500 mt-1">Cliquez sur l'onglet "Tâches Rémunérées" pour accepter une mission</p>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'missions' && (
        missions.length > 0 ? (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1, delayChildren: 0.2 },
              },
            }}
          >
            {missions.map((task) => (
              <motion.div
                key={task.id}
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700">
                    Disponible
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-800 mb-2">{task.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4">{task.description}</p>

                <div className="space-y-2 mb-4">
                  {task.location && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin className="w-4 h-4 text-orange-500" />
                      {task.location}
                    </div>
                  )}
                  {task.duration_hours && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock className="w-4 h-4 text-blue-500" />
                      {task.duration_hours}h estimées
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-slate-600">Rémunération</span>
                    <span className="text-2xl font-bold text-green-600">{task.reward?.toLocaleString('fr-FR')} FCFA</span>
                  </div>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Accepter la tâche
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="bg-white rounded-xl border border-dashed border-blue-200 p-12 text-center">
            <CheckSquare className="w-12 h-12 mx-auto mb-3 text-blue-300" />
            <p className="text-slate-600 font-medium">Aucune tâche disponible</p>
            <p className="text-sm text-slate-500 mt-1">Revenez bientôt pour de nouvelles opportunités !</p>
          </div>
        )
      )}

      {showAdd && <AddOpportunityModal onClose={() => setShowAdd(false)} onSuccess={() => refetch()} />}
    </div>
  );
}