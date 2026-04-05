import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, BarChart3, Settings, Shield, AlertCircle, Search, Zap, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import AdminUsers from '../components/admin/AdminUsers';
import AdminStats from '../components/admin/AdminStats';
import AdminConfig from '../components/admin/AdminConfig';
import AIScoutingPanel from '../components/admin/AIScoutingPanel';
import AdminFlashSalesPanel from '../components/admin/AdminFlashSalesPanel';
import AdminLeadsPanel from '../components/admin/AdminLeadsPanel';
import PriceComparisonPanel from '../components/admin/PriceComparisonPanel';
import AIPromptsPanel from '../components/admin/AIPromptsPanel';
import ModerationPanel from '../components/admin/ModerationPanel';
import AIModerationDashboard from '../components/admin/AIModerationDashboard';
import AdminGenerateAnnouncements from '../components/admin/AdminGenerateAnnouncements';
import AdminContentManager from '../components/admin/AdminContentManager';
import AdminReferralPanel from '../components/admin/AdminReferralPanel';

const FILTERS = [
  { id: 'all', label: 'Tout' },
  { id: 'stats', label: '📊 Stats' },
  { id: 'users', label: '👥 Utilisateurs' },
  { id: 'leads', label: '🎯 Leads' },
  { id: 'flash', label: '⚡ Flash Sales' },
  { id: 'moderation', label: '🛡️ Modération' },
  { id: 'ia', label: '🤖 IA' },
  { id: 'config', label: '⚙️ Config' },
];

export default function Admin() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        setIsAdmin(currentUser?.role === 'admin');
      } catch (error) {
        console.error('Auth error:', error);
      }
      setLoading(false);
    };
    checkAdmin();
  }, []);

  if (loading) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="p-6 lg:p-8 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-xl font-bold text-red-800 mb-1">Accès refusé</h1>
            <p className="text-red-700">Vous devez être administrateur pour accéder à cette page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Shield className="w-8 h-8 text-red-500" /> Administration
        </h1>
        {/* Barre de recherche */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher dans l'admin..."
            className="pl-9 pr-9"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {/* Filtres rapides */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeFilter === f.id
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminGenerateAnnouncements />
        <AdminContentManager />
      </div>

      <Tabs defaultValue={activeFilter !== 'all' && ['stats','users','moderation','config'].includes(activeFilter) ? activeFilter : 'stats'} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 bg-white border border-slate-200">
          <TabsTrigger value="stats" className="flex items-center gap-2 text-xs sm:text-sm">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Statistiques</span>
            <span className="sm:hidden">Stats</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2 text-xs sm:text-sm">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Utilisateurs</span>
            <span className="sm:hidden">Users</span>
          </TabsTrigger>
          <TabsTrigger value="moderation" className="flex items-center gap-2 text-xs sm:text-sm">
            <AlertCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Modération</span>
            <span className="sm:hidden">Mod</span>
          </TabsTrigger>
          <TabsTrigger value="config" className="flex items-center gap-2 text-xs sm:text-sm">
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Config</span>
            <span className="sm:hidden">⚙️</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stats">
          <AdminStats />
        </TabsContent>

        <TabsContent value="users">
          <AdminUsers />
        </TabsContent>

        <TabsContent value="config">
          <AdminConfig />
        </TabsContent>

        <TabsContent value="moderation">
          <ModerationPanel />
        </TabsContent>
      </Tabs>

      {/* Secondary Panels */}
      <div className="mt-12 space-y-8">
        {(activeFilter === 'all' || activeFilter === 'leads' || activeFilter === 'flash') && (
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-4">Outils avancés</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(activeFilter === 'all' || activeFilter === 'leads') && (
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-800 mb-4">Leads</h3>
                  <AdminLeadsPanel />
                </div>
              )}
              {(activeFilter === 'all' || activeFilter === 'flash') && (
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                  <h3 className="font-bold text-slate-800 mb-4">Ventes Flash</h3>
                  <AdminFlashSalesPanel />
                </div>
              )}
            </div>
          </div>
        )}

        {(activeFilter === 'all' || activeFilter === 'users') && (
          <div className="mb-8">
            <AdminReferralPanel />
          </div>
        )}

        {(activeFilter === 'all' || activeFilter === 'ia' || activeFilter === 'moderation') && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {(activeFilter === 'all' || activeFilter === 'ia') && (
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-4">IA Veille Marché</h3>
                <AIScoutingPanel />
              </div>
            )}
            {(activeFilter === 'all' || activeFilter === 'moderation' || activeFilter === 'ia') && (
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-4">Modération IA</h3>
                <AIModerationDashboard />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}