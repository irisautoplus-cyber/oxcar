import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Play, BookOpen, ShoppingBag, TrendingUp, Zap, Users, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';


const ICON_MAP = {
  'BookOpen': BookOpen,
  'ShoppingBag': ShoppingBag,
  'TrendingUp': TrendingUp,
  'Zap': Zap,
  'Users': Users,
};

export default function Tutorials() {
  const [expandedSection, setExpandedSection] = useState(null);
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: dbTutorials = [] } = useQuery({
    queryKey: ['tutorials'],
    queryFn: () => base44.entities.Tutorial.filter({ is_active: true }, 'order'),
  });

  const tutorials = dbTutorials.length > 0 ? dbTutorials : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-slate-800 mb-3">Centre de Tutoriels OXCAR</h1>
          <p className="text-lg text-slate-600">Apprenez à utiliser toutes les fonctionnalités de la plateforme</p>
        </motion.div>

        {/* Tutorial Grid */}
        {tutorials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {tutorials.map((tutorial, idx) => {
              const IconComponent = ICON_MAP[tutorial.icon] || BookOpen;
              const isExpanded = expandedSection === tutorial.id;

              return (
                <motion.div
                  key={tutorial.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer ${tutorial.bgColor}`}
                  onClick={() => setExpandedSection(isExpanded ? null : tutorial.id)}
                >
                  {/* Header */}
                  <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`p-3 rounded-lg ${tutorial.bgColor} border border-slate-300`}>
                        <IconComponent className={`w-6 h-6 ${tutorial.color}`} />
                      </div>
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ChevronDown className={`w-5 h-5 ${tutorial.color}`} />
                      </motion.div>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">{tutorial.title}</h3>
                    <p className="text-sm text-slate-600 mt-2">{tutorial.description}</p>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-t border-slate-200"
                    >
                      {/* Steps */}
                      <div className="p-6 bg-white">
                        <h4 className="font-semibold text-slate-800 mb-3">Étapes principales:</h4>
                        <ol className="space-y-2">
                          {tutorial.steps && tutorial.steps.map((step, stepIdx) => (
                            <li key={stepIdx} className="flex items-start gap-3">
                              <span className={`flex-shrink-0 w-6 h-6 rounded-full ${tutorial.bgColor} flex items-center justify-center font-bold text-sm ${tutorial.color}`}>
                                {stepIdx + 1}
                              </span>
                              <span className="text-slate-700 pt-0.5">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-dashed border-orange-200 p-10 text-center mb-12">
            <Zap className="w-10 h-10 mx-auto mb-3 text-orange-300" />
            <p className="text-slate-500 font-medium">Aucun tutoriel disponible</p>
            {user?.role === 'admin' && (
              <button 
                onClick={() => setShowAddModal(true)}
                className="text-orange-500 text-sm mt-2 hover:underline"
              >
                Créer le premier tutoriel →
              </button>
            )}
          </div>
        )}

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8"
        >
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Questions Fréquemment Posées</h2>
          
          <div className="space-y-4">
            {[
              {
                q: 'Comment vérifier mon identité (KYC)?',
                a: 'La vérification d\'identité se fait via votre tableau de bord. Cliquez sur "Vérification d\'identité" et suivez les étapes. Notre système utilise la reconnaissance faciale pour valider votre identité.'
              },
              {
                q: 'Quels modes de paiement sont acceptés?',
                a: 'Nous acceptons Mobile Money, cartes de crédit, et virements bancaires via notre partenaire GeniusPay.'
              },
              {
                q: 'Comment retirer mes gains?',
                a: 'Allez dans votre portefeuille, cliquez sur "Demander un retrait" et entrez vos informations bancaires. Les retraits sont traités en 2-3 jours ouvrables.'
              },
              {
                q: 'Est-ce que je peux annuler une commande?',
                a: 'Les commandes peuvent être annulées dans les 30 minutes suivant la validation. Après ce délai, contactez le vendeur ou notre support.'
              },
              {
                q: 'Quel est le coût pour publier une annonce?',
                a: 'Les coûts dépendent de votre forfait d\'abonnement. Consultez la page "Forfaits" pour voir les tarifs actuels.'
              }
            ].map((faq, idx) => (
              <div key={idx} className="pb-4 border-b border-slate-200 last:border-0">
                <h3 className="font-semibold text-slate-800 mb-2 flex items-start gap-2">
                  <Play className="w-4 h-4 text-orange-500 flex-shrink-0 mt-1" />
                  {faq.q}
                </h3>
                <p className="text-slate-600 ml-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Support CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-8 text-white text-center"
        >
          <h3 className="text-2xl font-bold mb-2">Vous avez encore des questions?</h3>
          <p className="mb-4">Notre équipe support est disponible 24/7 pour vous aider.</p>
          <a
            href="/support"
            className="inline-block bg-white text-orange-600 font-semibold px-6 py-3 rounded-lg hover:bg-orange-50 transition-colors"
          >
            Contacter le Support
          </a>
        </motion.div>
      </div>


    </div>
  );
}