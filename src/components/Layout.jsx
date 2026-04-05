import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Home, ShoppingBag, Zap, TrendingUp, Wrench, FileText, Menu, LogOut, Coins, Shield, BarChart3, User, TrendingUp as TrendingUpIcon, BookOpen, CheckSquare, MessageSquare, Truck, Bell, Gift } from 'lucide-react';

import { base44 } from '@/api/base44Client';
import AIAssistant from './AIAssistant';
import AIChatBot from './AIChatBot';
import TrialBanner from './TrialBanner';
import LiveActivityTicker from './LiveActivityTicker';
import AlertsSystem from './AlertsSystem';
import WalletBalance from './WalletBalance';
import FloatingSpotsBanner from './FloatingSpotsBanner';
import LanguageSwitcher from './LanguageSwitcher';
import CurrencySwitcher from './CurrencySwitcher';
import Footer from './Footer';
import CountrySelectModal from './CountrySelectModal';
import InstallPrompt from './InstallPrompt';

import DownloadAppBanner from './DownloadAppBanner';
import SearchThemesBar from './SearchThemesBar';
import FloatingNewsBanner from './FloatingNewsBanner';
import CombinedSupportWidget from './CombinedSupportWidget';
import AINotificationCenter from './AINotificationCenter';
import NotificationCenter from './NotificationCenter';
import DownloadAppInvitation from './DownloadAppInvitation';
import ExclusivePromoBar from './ExclusivePromoBar';
import WelcomeMessage from './WelcomeMessage';
import { useAuth } from '@/lib/AuthContext';
import { useTranslation } from '@/hooks/useTranslation';
import { useEffect } from 'react';

const getNavItems = (t, isAuthenticated, isAdmin) => {
  return {
    discover: [
      { path: '/', icon: Home, label: t('nav.home') },
      { path: '/marketplace', icon: ShoppingBag, label: 'Marketplace' },
      { path: '/flash-sales', icon: Zap, label: 'Ventes Flash' },
      { path: '/services', icon: Wrench, label: 'Services Locaux' },
      { path: '/opportunities', icon: TrendingUp, label: 'Opportunités B2B' }
    ],
    myActivity: isAuthenticated ? [
    { path: '/dashboard', icon: BarChart3, label: 'Tableau de bord' },
    { path: '/profile', icon: User, label: 'Mon Profil' },
    { path: '/messages', icon: MessageSquare, label: 'Conversations' },
    { path: '/wallet', icon: Coins, label: 'Portefeuille & Crédits' },
    { path: '/referral', icon: Gift, label: 'Parrainage & Récompenses' }
    ] : [],
    transport: isAuthenticated ? [
      { path: '/delivery', icon: Truck, label: 'Commander une livraison' },
      { path: '/become-delivery-partner', icon: Truck, label: 'Devenir livreur' }
    ] : [],
    seller: isAuthenticated ? [
      { path: '/provider-dashboard', icon: TrendingUpIcon, label: 'Mes Performances' }
    ] : []
  };
};

export default function Layout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useTranslation();
  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';
  const navGroups = getNavItems(t, isAuthenticated, isAdmin);

  const [showCountryModal, setShowCountryModal] = useState(() => false);

  // Offrir 20 crédits de bienvenue au premier login
  useEffect(() => {
    if (user?.email) {
      base44.functions.invoke('welcomeCredits', { email: user.email }).catch(() => {});
    }
  }, [user?.email]);

  // Afficher la modal si l'utilisateur n'a pas de pays renseigné
  useState(() => {
    if (user && !user.country) {
      setShowCountryModal(true);
    }
  });

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/' || location.pathname === '/Home';
    return location.pathname === path;
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:inset-auto`}>
        <div className="px-6 py-5 border-b border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
            <span className="text-white font-bold text-xl">OXCAR</span>
          </div>
          {user && (
            <p className="text-xs text-slate-400 px-0.5">{user.full_name}</p>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
          {isAdmin && (
            <>
              <Link
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === '/admin'
                    ? 'bg-red-500 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Shield className="w-5 h-5" />
                <span className="font-medium">Admin</span>
              </Link>
              <div className="border-t border-slate-700" />
            </>
          )}

          {/* DÉCOUVRIR */}
          <div>
            <p className="text-xs font-bold text-slate-400 px-4 mb-2 uppercase tracking-wide">📍 Découvrir</p>
            <div className="space-y-1">
              {navGroups.discover.map(({ path, icon: Icon, label }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm ${
                    isActive(path)
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* MON ACTIVITÉ */}
          {isAuthenticated && navGroups.myActivity.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-400 px-4 mb-2 uppercase tracking-wide">⚡ Mon Activité</p>
              <div className="space-y-1">
                {navGroups.myActivity.map(({ path, icon: Icon, label }) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm ${
                      isActive(path)
                        ? 'bg-orange-500 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </Link>
                ))}
                <Link
                  to="/chat"
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm ${
                    isActive('/chat')
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Messagerie</span>
                </Link>
                <Link
                  to="/search-alerts"
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm ${
                    isActive('/search-alerts')
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  <span>Alertes de recherche</span>
                </Link>
              </div>
            </div>
          )}

          {/* TRANSPORT & LIVRAISON */}
          {isAuthenticated && navGroups.transport.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-400 px-4 mb-2 uppercase tracking-wide">🚚 Transport</p>
              <div className="space-y-1">
                {navGroups.transport.map(({ path, icon: Icon, label }) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm ${
                      isActive(path)
                        ? 'bg-orange-500 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* VENDRE & PERFORMER */}
          {isAuthenticated && navGroups.seller.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-400 px-4 mb-2 uppercase tracking-wide">📊 Vendre</p>
              <div className="space-y-1">
                {navGroups.seller.map(({ path, icon: Icon, label }) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm ${
                      isActive(path)
                        ? 'bg-orange-500 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="px-4 pb-6 space-y-3 border-t border-slate-700 pt-6">
          <div className="space-y-2 text-xs">
            <Link
              to="/cgu"
              onClick={() => setSidebarOpen(false)}
              className="text-slate-400 hover:text-slate-300 flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Conditions d'utilisation</span>
            </Link>

            <Link
              to="/privacy"
              onClick={() => setSidebarOpen(false)}
              className="text-slate-400 hover:text-slate-300 flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Confidentialité</span>
            </Link>
          </div>
          <CurrencySwitcher />
          <LanguageSwitcher />
          {isAuthenticated && (
            <button
              onClick={() => base44.auth.logout()}
              className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">{t('nav.logout')}</span>
            </button>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 py-4 flex items-center gap-4 sticky top-0 z-30">
          <button className="lg:hidden p-1" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-6 h-6 text-slate-600" />
          </button>
          <WalletBalance />
          <div className="flex-1" />
          <NotificationCenter user={user} />
          <AINotificationCenter />
          {!isAuthenticated && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => base44.auth.redirectToLogin()}
                className="hidden sm:block text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                Se connecter
              </button>
              <button
                onClick={() => base44.auth.redirectToLogin()}
                className="text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
              >
                S'inscrire
              </button>
            </div>
          )}
        </header>

        <ExclusivePromoBar />
        <SearchThemesBar />
        <LiveActivityTicker />
        <TrialBanner />
        <WelcomeMessage />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      {showCountryModal && (
        <CountrySelectModal onClose={() => setShowCountryModal(false)} />
      )}
      <AIAssistant user={user} />
      <AIChatBot />
      <AlertsSystem />
      <FloatingSpotsBanner />
      <InstallPrompt />
      <DownloadAppBanner />
      <FloatingNewsBanner />
      <CombinedSupportWidget />
      <DownloadAppInvitation />
    </div>
  );
}