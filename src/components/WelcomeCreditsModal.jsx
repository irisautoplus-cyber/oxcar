import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Coins, Star, CheckCircle2, ArrowRight, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PACKS = [
  {
    name: 'Pack 20 unités',
    price: '50€',
    credits: 20,
    color: 'border-slate-200',
    badge: null,
    perks: ['20 contacts professionnels', 'Statut Client Premium', 'Accès fournisseurs ciblés'],
  },
  {
    name: 'Pack 50 unités',
    price: '80€',
    credits: 50,
    color: 'border-orange-400',
    badge: '⭐ Populaire',
    perks: ['50 contacts professionnels', 'Statut Client Premium', 'Accès fournisseurs ciblés'],
  },
  {
    name: 'Pack 100 unités',
    price: '100€',
    credits: 100,
    color: 'border-green-400',
    badge: '🎁 Meilleure offre',
    perks: ['100 contacts professionnels', 'Statut Client Premium', 'Page sponsorisée OFFERTE'],
  },
];

export default function WelcomeCreditsModal({ onClose }) {
  const navigate = useNavigate();

  const handleBuy = () => {
    onClose();
    navigate('/wallet');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-900 px-6 py-5 relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                <Coins className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-white font-black text-lg leading-tight">Bienvenue sur OXCAR ! 🎉</h2>
                <p className="text-orange-300 text-xs font-medium">Optimisez votre expérience dès maintenant</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-5">
            <p className="text-slate-700 text-sm leading-relaxed mb-1">
              Pour une utilisation <strong>optimale et illimitée</strong> des services OXCAR, vous pouvez acheter des <span className="text-orange-600 font-bold">CRÉDITS</span> :
            </p>
            <p className="text-slate-500 text-sm mb-5 leading-relaxed">
              Vos crédits vous permettront d'obtenir le statut <span className="bg-orange-100 text-orange-700 font-bold px-1 rounded">Client PREMIUM</span> ainsi que les coordonnées de professionnels et fournisseurs dont vous avez besoin pour déployer votre activité. <strong>1 contact = 1 unité.</strong>
            </p>

            {/* Packs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              {PACKS.map((pack) => (
                <div
                  key={pack.name}
                  className={`relative border-2 ${pack.color} rounded-xl p-4 flex flex-col gap-2`}
                >
                  {pack.badge && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-xs font-bold px-3 py-0.5 rounded-full whitespace-nowrap">
                      {pack.badge}
                    </span>
                  )}
                  <div className="text-center mt-1">
                    <p className="font-black text-slate-900 text-sm">{pack.name}</p>
                    <p className="text-2xl font-black text-orange-600 mt-1">{pack.price}</p>
                  </div>
                  <ul className="space-y-1">
                    {pack.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-1.5 text-xs text-slate-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Invitation */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3 mb-5">
              <UserPlus className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-800 font-semibold text-sm">Invitez vos contacts !</p>
                <p className="text-blue-600 text-xs mt-0.5">Partagez OXCAR avec vos collègues et partenaires pour agrandir votre réseau professionnel.</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={handleBuy} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold gap-2">
                <Coins className="w-4 h-4" /> Acheter des crédits
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button variant="outline" onClick={onClose} className="flex-1 text-slate-600">
                Plus tard
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}