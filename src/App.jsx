import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { LanguageProvider } from '@/lib/LanguageContext';
import { CurrencyProvider } from '@/lib/CurrencyContext';
import { AINotificationProvider } from '@/lib/AINotificationContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Layout from './components/Layout';
import Home from './pages/Home';
import DownloadPage from './pages/Download';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import FlashSales from './pages/FlashSales';
import Opportunities from './pages/Opportunities';
import Services from './pages/Services';
import CGU from './pages/CGU';
import Privacy from './pages/Privacy';
import Help from './pages/Help';
import Support from './pages/Support';
import Contact from './pages/Contact';
import Wallet from './pages/Wallet';
import Subscriptions from './pages/Subscriptions';
import Admin from './pages/Admin';
import Tutorials from './pages/Tutorials';
import Referral from './pages/Referral';

import Profile from './pages/Profile';
import ProviderDashboard from './pages/ProviderDashboard';
import LocalServices from './pages/LocalServices';
import Messages from './pages/Messages';
import BecomeDeliveryPartner from './pages/BecomeDeliveryPartner';
import OrderDelivery from './pages/OrderDelivery';
import RealtimeChat from './pages/RealtimeChat';
import SearchAlerts from './pages/SearchAlerts';
import Login from './pages/Login';
import Register from './pages/Register';
import FloatingNewsBanner from './components/FloatingNewsBanner';
import LeadCaptureWidget from './components/LeadCaptureWidget';
import TopPromoBanner from './components/TopPromoBanner';
import ScrollingPromoBar from './components/ScrollingPromoBar';
import AddictionPromptModal from './components/AddictionPromptModal';
import MinimizableDialog from './components/MinimizableDialog';
import WelcomeAdModal from './components/WelcomeAdModal';


const AuthenticatedApp = () => {
  const { isLoadingAuth, authError } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-900">
        <div className="w-8 h-8 border-4 border-slate-700 border-t-orange-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered' || authError.type === 'auth_required') {
      // App is public - allow access without login
      // User can interact but will be prompted to login for actions
    }
  }

  return (
    <Routes>
      <Route path="/download" element={<DownloadPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/flash-sales" element={<FlashSales />} />
        <Route path="/opportunities" element={<Opportunities />} />
        <Route path="/cgu" element={<CGU />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/help" element={<Help />} />
        <Route path="/support" element={<Support />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/services" element={<LocalServices />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/tutorials" element={<Tutorials />} />
        <Route path="/referral" element={<Referral />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/provider-dashboard" element={<ProviderDashboard />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/chat" element={<RealtimeChat />} />
        <Route path="/search-alerts" element={<SearchAlerts />} />
        <Route path="/become-delivery-partner" element={<BecomeDeliveryPartner />} />
        <Route path="/delivery" element={<OrderDelivery />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <LanguageProvider>
      <CurrencyProvider>
        <AuthProvider>
          <AINotificationProvider>
            <QueryClientProvider client={queryClientInstance}>
              <TopPromoBanner />
              <ScrollingPromoBar />
              <Router>
                <AuthenticatedApp />
                <FloatingNewsBanner />
                <LeadCaptureWidget />
                <AddictionPromptModal />
                <MinimizableDialog />
              </Router>
              <Toaster />
              <WelcomeAdModal />
            </QueryClientProvider>
          </AINotificationProvider>
        </AuthProvider>
      </CurrencyProvider>
    </LanguageProvider>
  )
}

export default App