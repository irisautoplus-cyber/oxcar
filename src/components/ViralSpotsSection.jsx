import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Zap, Heart, Share2 } from 'lucide-react';
import SocialShareButton from './SocialShareButton';

export default function ViralSpotsSection() {
  const [activeSpot, setActiveSpot] = useState(0);

  const { data: spots = [] } = useQuery({
    queryKey: ['viral-spots'],
    queryFn: async () => {
      const results = [];
      for (let i = 0; i < 3; i++) {
        const response = await base44.functions.invoke('generateAddictiveSpots', { spotType: 'all' });
        if (response.data?.spot) results.push(response.data.spot);
      }
      return results;
    },
    staleTime: 1000 * 60 * 5
  });

  if (spots.length === 0) return null;

  const current = spots[activeSpot] || spots[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-8 my-8 relative overflow-hidden"
    >
      {/* Animated background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-0 right-0 w-96 h-96 bg-orange-500 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <motion.span animate={{ rotate: [0, 360] }} transition={{ duration: 2, repeat: Infinity }}>
            🎯
          </motion.span>
          Pourquoi rejoindre OXCAR?
        </h2>
        <p className="text-slate-300 mb-8">Découvrez ce que disent nos utilisateurs</p>

        {/* Spot Display */}
        <motion.div
          key={activeSpot}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-8 mb-6"
        >
          <div className="flex items-start gap-4">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-5xl shrink-0"
            >
              {current.emoji}
            </motion.div>
            <div className="flex-1">
              <p className="text-white text-lg leading-relaxed">{current.content}</p>
              <p className="text-slate-400 text-xs mt-3 capitalize">{current.type}</p>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex gap-3 flex-wrap">
          <SocialShareButton text={current.content} />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveSpot((prev) => (prev + 1) % spots.length)}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors text-sm"
          >
            Voir plus
          </motion.button>
        </div>

        {/* Pagination */}
        <div className="flex gap-2 mt-4 justify-center">
          {spots.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => setActiveSpot(i)}
              className={`h-2 rounded-full transition-all ${
                i === activeSpot ? 'w-8 bg-orange-500' : 'w-2 bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>
    </motion.section>
  );
}