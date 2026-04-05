import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { X, Zap, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SocialShareButton from './SocialShareButton';

export default function AddictionIncitiveModal({ onClose }) {
  const [stats] = useState([
    { label: '2400+', detail: 'Produits actifs' },
    { label: '890+', detail: 'Services disponibles' },
    { label: '10k', detail: 'Transactions/jour' },
    { label: '+50%', detail: 'Revenus vendeurs' }
  ]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Header Gradient */}
        <div className="bg-gradient-to-br from-slate-900 via-orange-500 to-orange-600 p-8 text-center text-white relative overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl mb-3"
          >
            🚀
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">Rejoignez la révolution!</h2>
          <p className="text-orange-100 text-sm">Gagnez, vendez, prospérez avec OXCAR</p>

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map(({ label, detail }, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-3 text-center border border-orange-200"
              >
                <div className="text-2xl font-bold text-orange-600">{label}</div>
                <div className="text-xs text-slate-600 mt-1">{detail}</div>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <div className="space-y-3">
            <Button
              onClick={() => {
                window.location.href = '/subscriptions';
                onClose();
              }}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:shadow-lg py-6 text-base font-bold flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5" />
              S'abonner maintenant
            </Button>

            <div className="flex gap-2">
              <SocialShareButton text="🚀 Rejoignez 10k vendeurs sur OXCAR! Augmentez vos revenus de 50% 📈" />
              <Button
                onClick={onClose}
                variant="outline"
                className="flex-1"
              >
                Plus tard
              </Button>
            </div>
          </div>

          {/* Social Proof */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center text-sm text-blue-900">
            ✨ <strong>Offre limitée</strong>: 1er mois 50% de réduction
          </div>
        </div>
      </motion.div>
    </div>
  );
}