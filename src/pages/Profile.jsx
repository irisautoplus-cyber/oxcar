import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { User, Car, Package, LogOut, RefreshCw, Globe, Wallet, Settings, Info, Mail, FileText, Bell, TrendingUp, PenSquare, ChevronRight, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import CountrySelectModal from '../components/CountrySelectModal';
import { Button } from '@/components/ui/button';
import OrderTracker from '../components/OrderTracker';
import EarningsPortfolio from '../components/profile/EarningsPortfolio';

const TABS = [
  { key: 'missions', label: 'Missions', icon: Package },
  { key: 'earnings', label: 'Revenus', icon: Wallet },
  { key: 'info', label: 'Profil', icon: User },
  { key: 'settings', label: 'Paramètres', icon: Settings },
];

export default function Profile() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('earnings');
  const [showCountryModal, setShowCountryModal] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      try {
        const u = await base44.auth.me();
        setUser(u);
      } catch {
        await base44.auth.redirectToLogin();
      }
    };
    getUser();
  }, []);

  const { data: requests = [], refetch, isFetching } = useQuery({
    queryKey: ['my-taxi-requests', user?.email],
    queryFn: () => base44.entities.TaxiRequest.filter({ created_by: user.email }, '-created_date', 50),
    enabled: !!user,
  });

  const { data: earnings } = useQuery({
    queryKey: ['earnings', user?.email],
    queryFn: () => user ? base44.entities.UserEarnings.filter({ user_email: user.email }).then(e => e?.[0]) : null,
    enabled: !!user,
  });

  const { data: missions = [] } = useQuery({
    queryKey: ['my-missions', user?.email],
    queryFn: () => user ? base44.entities.MissionAcceptance.filter({ worker_email: user.email }, '-created_date', 50) : [],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  const activeRequests = requests.filter(r => ['en_attente', 'acceptée', 'en_cours'].includes(r.status));
  const pastRequests = requests.filter(r => ['terminée', 'annulée'].includes(r.status));

  return (
    <>
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      {/* Profile card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white mb-6 flex items-center gap-4">
        <div className="w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center text-xl font-bold shrink-0">
          {user.full_name?.[0]?.toUpperCase() || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">{user.full_name || 'Utilisateur'}</h1>
          <p className="text-slate-400 text-sm truncate">{user.email}</p>
          <span className={`mt-1 inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${user.role === 'admin' ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
            {user.role === 'admin' ? '⭐ Admin' : '👤 Utilisateur'}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => base44.auth.logout()}
          className="text-slate-400 hover:text-white hover:bg-slate-700 shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-6">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab: Missions */}
      {tab === 'missions' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-700">Mes missions acceptées</h2>
          </div>

          {missions.length > 0 ? (
            <div className="space-y-3">
              {missions.map(mission => (
                <div key={mission.id} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">{mission.mission_id}</p>
                      <p className="text-sm text-slate-500">{mission.accepted_date ? new Date(mission.accepted_date).toLocaleDateString('fr-FR') : 'Récemment'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      mission.status === 'completed' ? 'bg-green-100 text-green-700' :
                      mission.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {mission.status === 'completed' ? '✓ Complétée' :
                       mission.status === 'in_progress' ? '🔄 En cours' :
                       '⏳ Acceptée'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <Package className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="font-medium">Aucune mission acceptée</p>
              <a href="/missions" className="text-sm text-orange-500 hover:underline mt-2 inline-block">
                Explorer les missions disponibles →
              </a>
            </div>
          )}
        </div>
      )}

      {/* Tab: Earnings */}
      {tab === 'earnings' && (
        <EarningsPortfolio earnings={earnings} user={user} />
      )}

      {/* Tab: Wallet */}
      {tab === 'wallet' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-8 text-white shadow-lg">
            <p className="text-orange-100 text-sm mb-2">Solde disponible</p>
            <h2 className="text-5xl font-bold mb-1">{Math.floor(wallet?.balance || 0)}</h2>
            <p className="text-orange-100">crédits FCFA</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-600 mb-1">Gagnés</p>
              <p className="text-2xl font-bold text-green-600">{Math.floor(wallet?.total_earned || 0)}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-600 mb-1">Dépensés</p>
              <p className="text-2xl font-bold text-red-600">{Math.floor(wallet?.total_spent || 0)}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-800 mb-4">Informations</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-600">Dernier rechargement</span>
                <span className="font-semibold text-slate-800">
                  {wallet?.last_topup ? new Date(wallet.last_topup).toLocaleDateString('fr-FR') : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Courses */}
      {tab === 'courses' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-700">Suivi de mes courses</h2>
            <button
              onClick={() => refetch()}
              className="text-xs text-orange-500 flex items-center gap-1 hover:underline"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              Actualiser
            </button>
          </div>

          {activeRequests.length > 0 && (
            <div className="mb-6">
              <p className="text-xs font-bold text-orange-500 uppercase tracking-wide mb-3">🔴 En cours</p>
              <div className="space-y-4">
                {activeRequests.map(req => <OrderTracker key={req.id} request={req} />)}
              </div>
            </div>
          )}

          {pastRequests.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Historique</p>
              <div className="space-y-4">
                {pastRequests.map(req => <OrderTracker key={req.id} request={req} />)}
              </div>
            </div>
          )}

          {requests.length === 0 && (
            <div className="text-center py-16 text-slate-400">
              <Car className="w-14 h-14 mx-auto mb-4 text-slate-200" />
              <p className="font-medium">Aucune course pour le moment</p>
              <p className="text-sm mt-1">Vos courses apparaîtront ici avec leur statut en temps réel.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab: Settings */}
      {tab === 'settings' && (
        <div className="space-y-4">
          {/* À propos d'OXCAR */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide px-5 pt-4 pb-2">À propos d'OXCAR</p>
            {[
              { icon: Info, label: 'Qui sommes-nous ?', to: '/help' },
              { icon: Mail, label: 'Nous contacter', to: '/support' },
              { icon: FileText, label: 'Conditions générales & infos légales', to: '/cgu' },
            ].map(({ icon: Icon, label, to }) => (
              <Link key={label} to={to} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium text-slate-700">{label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </Link>
            ))}
          </div>

          {/* Votre paramétrage */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide px-5 pt-4 pb-2">Votre paramétrage</p>
            <button
              onClick={() => setShowCountryModal(true)}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors border-t border-slate-100"
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">Paramétrez vos alertes / email</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>
            <Link to="/subscriptions" className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors border-t border-slate-100">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">Augmentez votre indice de popularité</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </Link>
            <Link to="/dashboard" className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors border-t border-slate-100">
              <div className="flex items-center gap-3">
                <PenSquare className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">Décrivez votre activité</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </Link>
          </div>

          {/* Déconnexion */}
          <button
            onClick={() => base44.auth.logout()}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 font-semibold text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" /> Se déconnecter
          </button>
        </div>
      )}

      {/* Tab: Info */}
      {tab === 'info' && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
          {[
            { label: 'Nom complet', value: user.full_name },
            { label: 'Email', value: user.email },
            { label: 'Rôle', value: user.role === 'admin' ? 'Administrateur' : 'Utilisateur' },
            { label: 'Pays', value: user.country_name || null, action: () => setShowCountryModal(true) },
            { label: 'Membre depuis', value: new Date(user.created_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) },
            { label: 'Courses totales', value: `${requests.length} course${requests.length > 1 ? 's' : ''}` },
            { label: 'Courses terminées', value: `${requests.filter(r => r.status === 'terminée').length} terminée${requests.filter(r => r.status === 'terminée').length > 1 ? 's' : ''}` },
          ].map(({ label, value, action }) => (
            <div key={label} className="flex items-center justify-between px-5 py-3.5">
              <span className="text-sm text-slate-500">{label}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">{value || '—'}</span>
                {action && (
                  <button onClick={action} className="text-xs text-orange-500 hover:underline flex items-center gap-1">
                    <Globe className="w-3 h-3" /> {value ? 'Changer' : 'Définir'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>

    {showCountryModal && (
      <CountrySelectModal onClose={async () => {
        setShowCountryModal(false);
        const u = await base44.auth.me();
        setUser(u);
      }} />
    )}
    </>
  );
}