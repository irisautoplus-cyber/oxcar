import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const defaultNews = [
{ id: 'default-1', title: '💡 Conseil', type: 'conseil', content: 'Vérifiez toujours l\'identité de vos partenaires avant une transaction', emoji: '💡', order: 1 },
{ id: 'default-2', title: '🚀 Astuce', type: 'conseil', content: 'Utilisez des mots-clés pertinents pour améliorer la visibilité de vos annonces', emoji: '🚀', order: 2 },
{ id: 'default-3', title: '📈 Marché', type: 'actualite', content: 'Le secteur du commerce B2B en Afrique croît de 25% par an', emoji: '📈', order: 3 },
{ id: 'default-4', title: '🎯 Stratégie', type: 'conseil', content: 'Répondez rapidement aux messages pour augmenter vos chances de fermer une affaire', emoji: '🎯', order: 4 },
{ id: 'default-5', title: '💰 Opportunité', type: 'actualite', content: 'Nouveaux débouchés dans le secteur agroalimentaire en Côte d\'Ivoire', emoji: '💰', order: 5 }];


export default function FloatingNewsBanner() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: newsItems = [] } = useQuery({
    queryKey: ['news-banner'],
    queryFn: async () => {
      try {
        const items = await base44.entities.News.filter({ is_active: true }, 'order', 50);
        return items && items.length > 0 ? items : defaultNews;
      } catch {
        return defaultNews;
      }
    },
    staleTime: 5 * 60 * 1000
  });

  const allItems = newsItems.length > 0 ? newsItems : defaultNews;
  const current = allItems[currentIndex] || allItems[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % allItems.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [allItems.length]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-6 left-6 z-40 w-72 max-w-[calc(100vw-48px)]">
        
        {/* Closed State - Mini Preview */}
        

















        

        {/* Expanded State - Full List */}
        {isOpen &&
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white rounded-lg shadow-xl border border-orange-200 overflow-hidden">
          
            {/* Header */}
            









          

            {/* Current Item Details */}
            










          

            {/* Scrollable List */}
            <div className="max-h-32 overflow-y-auto">
              

















            
            </div>

            {/* Footer */}
            <div className="bg-orange-50 border-t border-orange-200 p-2 text-center">
              <p className="text-xs text-orange-600 font-semibold">
                {currentIndex + 1} / {allItems.length}
              </p>
            </div>
          </motion.div>
        }
      </motion.div>
    </AnimatePresence>);

}