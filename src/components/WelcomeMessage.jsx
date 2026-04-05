import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';

const GUEST_MESSAGES = [
  { emoji: '👋', title: 'Bienvenue sur OXCAR !', desc: 'Inscrivez-vous gratuitement pour accéder à toutes les fonctionnalités' },
  { emoji: '🛒', title: 'Marketplace africaine', desc: 'Des milliers de produits et services disponibles' },
  { emoji: '⚡', title: 'Ventes Flash', desc: 'Connectez-vous pour profiter des offres exclusives' },
  { emoji: '💼', title: 'Opportunités B2B', desc: 'Développez votre business en Afrique de l\'Ouest' },
  { emoji: '🎁', title: 'Bonus d\'inscription', desc: 'Recevez 20 crédits offerts à votre inscription !' },
];

const USER_MESSAGES = (name) => [
  { emoji: '👋', title: `Bon retour, ${name?.split(' ')[0] || 'vous'} !`, desc: 'Prêt à explorer les nouvelles opportunités du jour ?' },
  { emoji: '💰', title: 'Gagnez des crédits', desc: 'Parrainez vos proches et accumulez des points' },
  { emoji: '🔔', title: 'Nouveautés disponibles', desc: 'De nouvelles annonces ont été publiées depuis votre dernière visite' },
  { emoji: '🚀', title: 'Boostez votre activité', desc: 'Publiez une annonce ou consultez vos messages' },
  { emoji: '⭐', title: 'Merci de votre fidélité !', desc: 'Continuez à explorer et à grandir avec OXCAR' },
];

export default function WelcomeMessage() {
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);

  const messages = user ? USER_MESSAGES(user.full_name) : GUEST_MESSAGES;

  useEffect(() => {
    setCurrentIndex(0);
  }, [!!user]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [messages.length]);

  const current = messages[currentIndex];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${!!user}-${currentIndex}`}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.35 }}
        className={`px-4 py-2 text-sm flex items-center gap-2 border-b ${
          user
            ? 'bg-orange-50 border-orange-100 text-orange-800'
            : 'bg-slate-50 border-slate-100 text-slate-700'
        }`}
      >
        <span className="text-base">{current.emoji}</span>
        <span className="font-bold">{current.title}</span>
        <span className="hidden sm:inline text-slate-500">— {current.desc}</span>
        {!user && (
          <button
            onClick={() => base44.auth.redirectToLogin()}
            className="ml-auto shrink-0 text-xs font-bold bg-orange-500 text-white px-3 py-1 rounded-full hover:bg-orange-600 transition-colors"
          >
            S'inscrire
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}