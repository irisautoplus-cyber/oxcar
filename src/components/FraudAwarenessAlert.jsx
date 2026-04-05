import { AlertTriangle, MessageSquare, MapPin, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FraudAwarenessAlert() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl p-6 mb-8">
      
      <div className="flex gap-4">
        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
          <AlertTriangle className="w-6 h-6 text-red-600" />
        </div>
        
        <div className="flex-1">
          <h3 className="text-lg font-bold text-red-900 mb-2">⚠️ Attention à la Fraude et aux Arnaques</h3>
          <p className="text-red-800 mb-4">
            OXCAR est une plateforme de mise en relation. Nous recommandons fortement d'utiliser nos outils de messagerie intégrée et de procéder aux échanges dans des lieux publics pour votre sécurité.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <div className="bg-white rounded-lg p-3 border border-red-100">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-5 h-5 text-red-600" />
                <span className="font-semibold text-red-900 text-sm">Messagerie Intégrée</span>
              </div>
              <p className="text-xs text-red-700">Utilisez notre système de chat sécurisé. Ne partagez jamais vos contacts personnels.</p>
            </div>

            <div className="bg-white rounded-lg p-3 border border-red-100">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-red-600" />
                <span className="font-semibold text-red-900 text-sm">Lieux Publics</span>
              </div>
              <p className="text-xs text-red-700">Rencontrez uniquement dans des endroits publics éclairés et reconnaissables.</p>
            </div>

            <div className="bg-white rounded-lg p-3 border border-red-100">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-red-600" />
                <span className="font-semibold text-red-900 text-sm">Vérifier l'Identité</span>
              </div>
              <p className="text-xs text-red-700">Consultez le profil, les évaluations et demandez des références avant toute transaction.</p>
            </div>
          </div>

          <div className="bg-red-100 rounded-lg p-3 border border-red-200">
            <p className="text-xs text-red-900 font-semibold mb-1">🚨 Signaler une Fraude</p>
            <p className="text-xs text-red-800">Si vous suspectez une arnaque, signalez-la immédiatement en cliquant sur le bouton "Signaler" sur l'annonce ou le profil. Notre équipe traitera votre rapport dans les 24 heures.</p>
          </div>
        </div>
      </div>
    </motion.div>);

}