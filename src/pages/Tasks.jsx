import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Clock, MapPin, DollarSign, Zap, Plus, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function TasksPage() {
  const [user, setUser] = useState(null);
  const [filter, setFilter] = useState('available');
  const queryClient = useQueryClient();

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: missions = [] } = useQuery({
    queryKey: ['missions', filter],
    queryFn: () => base44.entities.Mission.filter({ status: filter }, '-created_date', 50),
    enabled: !!user,
  });

  const { data: completedMissions = [] } = useQuery({
    queryKey: ['completed-missions', user?.email],
    queryFn: () => user ? base44.entities.Mission.filter({ accepted_by: user.email, status: 'completed' }) : [],
    enabled: !!user,
  });

  const totalEarned = completedMissions.reduce((sum, m) => sum + (m.reward || 0), 0);
  const activeCount = missions.filter(m => m.status === 'available').length;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-8 text-white"
      >
        <h1 className="text-3xl font-bold mb-2">Tâches Rémunérées</h1>
        <p className="text-purple-100">Gagnez de l'argent en complétant des missions simples</p>
      </motion.div>

      {/* Stats */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
        }}
      >
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-600">Tâches Actives</span>
            <Zap className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-3xl font-bold text-slate-800">{activeCount}</p>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-600">Complétées</span>
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-slate-800">{completedMissions.length}</p>
        </motion.div>

        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-600">Total Gagné</span>
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-slate-800">{totalEarned.toLocaleString('fr-FR')} FCFA</p>
        </motion.div>
      </motion.div>

      {/* Filters & Action */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex gap-2">
          {['available', 'assigned', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === status
                  ? 'bg-purple-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-purple-300'
              }`}
            >
              {status === 'available' ? 'Disponibles' : status === 'assigned' ? 'En cours' : 'Complétées'}
            </button>
          ))}
        </div>
        {user?.role === 'admin' && (
          <Button className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Publier une tâche
          </Button>
        )}
      </div>

      {/* Tasks Grid */}
      {missions.length > 0 ? (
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
          {missions.map((task, idx) => (
            <motion.div
              key={task.id}
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col"
            >
              <div className="flex items-start justify-between mb-3">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  task.status === 'available'
                    ? 'bg-green-100 text-green-700'
                    : task.status === 'assigned'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  {task.status === 'available' ? 'Disponible' : task.status === 'assigned' ? 'En cours' : 'Complétée'}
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
                {task.status === 'available' && (
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    Accepter la tâche
                  </Button>
                )}
                {task.status === 'assigned' && task.accepted_by === user?.email && (
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    Marquer comme complétée
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="bg-white rounded-xl border border-dashed border-purple-200 p-12 text-center">
          <Zap className="w-12 h-12 mx-auto mb-3 text-purple-300" />
          <p className="text-slate-600 font-medium">Aucune tâche {filter === 'available' ? 'disponible' : 'dans cette catégorie'}</p>
          <p className="text-sm text-slate-500 mt-1">Revenez bientôt pour de nouvelles opportunités !</p>
        </div>
      )}
    </div>
  );
}