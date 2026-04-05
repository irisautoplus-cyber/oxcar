import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Download, Zap, TrendingUp, Bell, X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const welcomeMessages = [
"Bienvenue! 🎉 Rejoignez des milliers de vendeurs gagnants",
"Prêt à multiplier vos revenus? 💰",
"La révolution du commerce africain commence ici ⚡",
"Gagnez plus, travaillez mieux, vivez mieux 🚀",
"Votre succès commence maintenant! 🎯"];


export default function DownloadAppInvitation() {
  const [isVisible, setIsVisible] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);

  const { data: opportunities = [] } = useQuery({
    queryKey: ['download-opportunities'],
    queryFn: () => base44.entities.Opportunity.list('-created_date', 5)
  });

  const { data: flashSales = [] } = useQuery({
    queryKey: ['download-flash-sales'],
    queryFn: () => base44.entities.FlashSale.filter({ is_active: true }, '-created_date', 3)
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % welcomeMessages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  const totalOps = opportunities.length + flashSales.length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-6 left-6 z-40 w-96 max-w-[calc(100vw-48px)]">
        
        <div className="bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 rounded-2xl shadow-2xl overflow-hidden">
          {/* Close Button */}
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-3 right-3 p-1.5 hover:bg-white/20 rounded-lg transition-colors z-10">
            
            <X className="w-4 h-4 text-white" />
          </button>

          {/* Main Content */}
          









































































          

          {/* Pulse Animation Indicator */}
          





          
        </div>
      </motion.div>
    </AnimatePresence>);

}