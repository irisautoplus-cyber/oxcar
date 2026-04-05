import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, TrendingUp, Clock, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';

const offers = [
{ emoji: '💰', text: 'Gagne 1000 FCFA par annonce créée' },
{ emoji: '⚡', text: 'Bonus inscription: 5000 crédits gratuits' },
{ emoji: '🎯', text: 'Chaque opportunité = revenu immédiat' },
{ emoji: '🚀', text: 'Augmente tes revenus de 300% en 30 jours' }];


export default function AddictionPromptModal() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentOffer, setCurrentOffer] = useState(0);

  useEffect(() => {
    // Afficher après 3 secondes
    const timer = setTimeout(() => setIsVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setCurrentOffer((prev) => (prev + 1) % offers.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible &&
      <>
          {/* Overlay */}
          




        
        

          {/* Modal */}
          <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-96 max-w-[calc(100vw-32px)]">
          
            <div className="bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 rounded-3xl shadow-2xl overflow-hidden">
              {/* Header */}
              










            

              {/* Rotating Offers */}
              













            

              {/* Features */}
              



















            

              {/* CTA Button */}
              












            

              {/* Countdown */}
              

            
            </div>
          </motion.div>
        </>
      }
    </AnimatePresence>);

}