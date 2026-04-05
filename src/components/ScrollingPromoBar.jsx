import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const promoMessages = [
  "🚀 FLASH PROMO: Gagnez 5000 FCFA en 24h • ",
  "💰 Jean a gagné 250k FCFA ce mois • ",
  "⚡ OFFRE LIMITÉE: +100 crédits gratuits si tu t'inscrits maintenant • ",
  "📈 500+ vendeurs actifs gagnent de l'argent MAINTENANT • ",
  "🎯 Chaque opportunité = De l'argent dans ta poche • ",
  "🔥 Les 48 prochaines inscriptions reçoivent -50% • ",
  "💎 Premium: Accès illimité à 1000+ offres • ",
  "🏆 Top vendeur ce mois: +850k FCFA de revenus • ",
  "⏰ TEMPS LIMITÉ: Bonus inscription = 1000 crédits • ",
  "🌟 Prêt à devenir riche? Rejoins OXCAR maintenant • ",
  "⭐ Augmentez votre indice de popularité • ",
  "💡 CONSEIL: Vérifiez toujours l'identité de vos partenaires avant une transaction • ",
  "🎓 ASTUCE: Utilisez des mots-clés pertinents pour améliorer la visibilité de vos annonces • ",
  "📰 ACTUALITÉ: Le secteur du commerce B2B en Afrique croît de 25% par an • ",
  "⚡ STRATÉGIE: Répondez rapidement aux messages pour augmenter vos chances de fermer une affaire • ",
  "💰 OPPORTUNITÉ: Nouveaux débouchés dans le secteur agroalimentaire en Côte d'Ivoire • ",
  "🛡️ CONSEIL: Utilisez l'authentification à deux facteurs pour sécuriser votre compte • ",
  "📊 MARCHÉ: Les produits électroniques connaissent une hausse de 35% cette année • ",
  "🎯 CONSEIL: Créez des descriptions détaillées pour vos produits et services • ",
  "🌍 ACTUALITÉ: Nouveaux partenariats commerciaux entre pays d'Afrique de l'Ouest • "
];

export default function ScrollingPromoBar() {
  const [displayText, setDisplayText] = useState(
    promoMessages.join(' • ')
  );

  useEffect(() => {
    const fullText = promoMessages.join(' • ') + ' • ';
    setDisplayText(fullText);
  }, []);

  return (
    <div className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 text-white py-2.5 overflow-hidden relative z-45">
      <div className="relative whitespace-nowrap">
        <motion.div
          className="inline-block text-sm md:text-base font-bold"
          animate={{ x: ['0%', '-100%'] }}
          transition={{
            duration: 120,
            repeat: Infinity,
            ease: 'linear'
          }}
        >
          {displayText}
        </motion.div>

        {/* Duplicate for seamless loop */}
        <motion.div
          className="inline-block text-sm md:text-base font-bold ml-8"
          animate={{ x: ['0%', '-100%'] }}
          transition={{
            duration: 120,
            repeat: Infinity,
            ease: 'linear'
          }}
        >
          {displayText}
        </motion.div>
      </div>

      {/* Gradient overlay pour l'effet fade */}
      <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-red-500 to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-yellow-500 to-transparent pointer-events-none" />
    </div>
  );
}