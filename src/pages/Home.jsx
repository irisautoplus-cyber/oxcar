import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Zap, ShoppingBag, TrendingUp, Wrench, ArrowRight, MapPin } from 'lucide-react';
import ShareAppButtons from '../components/ShareAppButtons';
import FlashSaleCard from '../components/FlashSaleCard';
import ProductCard from '../components/ProductCard';
import OpportunityCard from '../components/OpportunityCard';

import PromoBanners from '../components/PromoBanners';
import DailyStreak from '../components/DailyStreak';
import HotRightNow from '../components/HotRightNow';
import PremiumAdsManager from '../components/PremiumAdsManager';
import InvitationBanner from '../components/InvitationBanner';
import ViralSpotsSection from '../components/ViralSpotsSection';
import AddictionIncitiveModal from '../components/AddictionIncitiveModal';
import FraudAwarenessAlert from '../components/FraudAwarenessAlert';
import WelcomeCreditsModal from '../components/WelcomeCreditsModal';
import TestimonialsSection from '../components/TestimonialsSection';
import GuestShowcase from '../components/GuestShowcase';

export default function Home() {
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [modalShown, setModalShown] = useState(localStorage.getItem('incentiveModalShown'));

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      // Afficher le modal de bienvenue à la 1ère connexion
      if (currentUser && !localStorage.getItem('welcomeCreditsShown')) {
        setTimeout(() => setShowWelcomeModal(true), 1000);
        localStorage.setItem('welcomeCreditsShown', 'true');
      }
    };
    getUser();

    // Afficher modal au 1er chargement de la session
    if (!modalShown && !user?.role?.includes('admin')) {
      setTimeout(() => {
        setShowModal(true);
        localStorage.setItem('incentiveModalShown', 'true');
      }, 2000);
    }
  }, []);
  const { data: flashSales = [] } = useQuery({
    queryKey: ['flash-sales-home'],
    queryFn: () => base44.entities.FlashSale.list('-created_date', 3)
  });
  const { data: products = [] } = useQuery({
    queryKey: ['products-home'],
    queryFn: () => base44.entities.Product.filter({ is_featured: true }, '-created_date', 6)
  });
  const { data: opportunities = [] } = useQuery({
    queryKey: ['opportunities-home'],
    queryFn: () => base44.entities.Opportunity.list('-created_date', 3)
  });

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <FraudAwarenessAlert />
      <InvitationBanner user={user} />
      <DailyStreak />
      <PremiumAdsManager />

      {/* Hero */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-8 text-white relative overflow-hidden"
      >
        <motion.div 
          animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" 
        />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-orange-500/5 rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none" />
        <div className="relative">
          <div className="flex items-start justify-between gap-4 mb-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex items-center gap-2 text-orange-400 text-sm font-semibold"
            >
              <motion.span animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }}>
                <Zap className="w-4 h-4" />
              </motion.span>
              <span>Le Marché Intelligent</span>
            </motion.div>
            <div className="flex flex-col items-end gap-2">
              <ShareAppButtons />
              <TestimonialsSection compact />
            </div>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-3xl lg:text-4xl font-bold mb-3 leading-tight"
          >
            Opportunités · Ventes Flash<br />
            <span className="text-orange-400">Marketplace · Services</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-slate-300 mb-6 max-w-lg text-sm"
          >
            Plateforme de mise en relation entre acheteurs, vendeurs et prestataires. Livraison géolocalisée disponible partout.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="flex flex-wrap gap-3"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/marketplace" className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors text-sm">
                <ShoppingBag className="w-4 h-4" /> Explorer le marché
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/flash-sales" className="bg-slate-700 hover:bg-slate-600 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors text-sm">
                <Zap className="w-4 h-4" /> Ventes Flash
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div 
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1,
              delayChildren: 0.2,
            },
          },
        }}
      >
        {[
          { label: 'Produits', value: '2 400+', icon: ShoppingBag, iconCls: 'text-blue-500', bgCls: 'bg-blue-50', to: '/marketplace' },
          { label: 'Ventes Flash', value: '48 actives', icon: Zap, iconCls: 'text-orange-500', bgCls: 'bg-orange-50', to: '/flash-sales' },
          { label: 'Opportunités', value: '312', icon: TrendingUp, iconCls: 'text-green-500', bgCls: 'bg-green-50', to: '/opportunities' },
          { label: 'Services', value: '890+', icon: Wrench, iconCls: 'text-purple-500', bgCls: 'bg-purple-50', to: '/services' },
        ].map(({ label, value, icon: StatIcon, iconCls, bgCls, to }) => (
          <motion.div
            key={label}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 },
            }}
            whileHover={{ y: -5, boxShadow: '0 20px 25px -5rgba(0,0,0,0.1)' }}
          >
            <Link to={to} className="block bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow h-full">
              <div className={`w-10 h-10 ${bgCls} rounded-lg flex items-center justify-center mb-3`}>
                <StatIcon className={`w-5 h-5 ${iconCls}`} />
              </div>
              <div className="text-2xl font-bold text-slate-800">{value}</div>
              <div className="text-sm text-slate-500">{label}</div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Flash Sales */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Zap className="w-5 h-5 text-orange-500" /> Ventes Flash
          </h2>
          <Link to="/flash-sales" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
            Voir tout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {flashSales.length > 0 ? (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1, delayChildren: 0.3 },
              },
            }}
          >
            {flashSales.map(sale => (
              <motion.div key={sale.id} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                <FlashSaleCard sale={sale} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="bg-white rounded-xl border border-dashed border-orange-200 p-10 text-center">
            <Zap className="w-10 h-10 mx-auto mb-3 text-orange-300" />
            <p className="text-slate-500 font-medium">Aucune vente flash active</p>
            <Link to="/flash-sales" className="text-orange-500 text-sm mt-1 inline-block hover:underline">Créer une vente flash →</Link>
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800">Produits en vedette</h2>
          <Link to="/marketplace" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
            Voir tout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {products.length > 0 ? (
          <motion.div 
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.05, delayChildren: 0.4 },
              },
            }}
          >
            {products.map(product => (
              <motion.div key={product.id} variants={{ hidden: { opacity: 0, scale: 0.8 }, visible: { opacity: 1, scale: 1 } }}>
                <ProductCard product={product} compact />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="bg-white rounded-xl border border-dashed border-blue-200 p-10 text-center">
            <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-blue-300" />
            <p className="text-slate-500 font-medium">Aucun produit en vedette</p>
            <Link to="/marketplace" className="text-orange-500 text-sm mt-1 inline-block hover:underline">Ajouter un produit →</Link>
          </div>
        )}
      </section>

      {/* Opportunities */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" /> Opportunités récentes
          </h2>
          <Link to="/opportunities" className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1">
            Voir tout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {opportunities.length > 0 ? (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1, delayChildren: 0.5 },
              },
            }}
          >
            {opportunities.map(opp => (
              <motion.div key={opp.id} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                <OpportunityCard opportunity={opp} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="bg-white rounded-xl border border-dashed border-green-200 p-10 text-center">
            <TrendingUp className="w-10 h-10 mx-auto mb-3 text-green-300" />
            <p className="text-slate-500 font-medium">Aucune opportunité publiée</p>
            <Link to="/opportunities" className="text-orange-500 text-sm mt-1 inline-block hover:underline">Publier une opportunité →</Link>
          </div>
        )}
      </section>

      {/* Showcase pour visiteurs non inscrits */}
      {!user && <GuestShowcase />}

      {/* Viral Spots Section */}
      <ViralSpotsSection />

      {/* Promo Banners */}
      <PromoBanners />

      {/* Hot Right Now */}
      <HotRightNow />

      {/* Trust System Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div>
          <motion.h3 
            animate={{ letterSpacing: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-xl font-bold mb-1"
          >
            Système d'Évaluations ⭐
          </motion.h3>
          <p className="text-green-100 text-sm">Consultez les avis vérifiés et le score de confiance de nos vendeurs et prestataires</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link to="/marketplace" className="bg-white text-green-600 font-semibold px-5 py-2.5 rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2 shrink-0">
            Découvrir
          </Link>
        </motion.div>
      </motion.div>

      {/* Incentive Modal */}
      {showModal && (
        <AddictionIncitiveModal onClose={() => setShowModal(false)} />
      )}
      {showWelcomeModal && (
        <WelcomeCreditsModal onClose={() => setShowWelcomeModal(false)} />
      )}
    </div>
  );
}