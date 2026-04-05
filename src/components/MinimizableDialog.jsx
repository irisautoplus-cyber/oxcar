import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, MessageCircle } from 'lucide-react';

const news = [
  { id: 1, emoji: '💡', title: 'Conseil du jour', content: 'Vérifiez l\'identité de vos partenaires avant une transaction' },
  { id: 2, emoji: '🚀', title: 'Astuce', content: 'Utilisez des mots-clés pertinents pour améliorer la visibilité' },
  { id: 3, emoji: '📈', title: 'Marché', content: 'Le secteur du commerce B2B en Afrique croît de 25% par an' },
  { id: 4, emoji: '🎯', title: 'Stratégie', content: 'Répondez rapidement aux messages pour augmenter vos chances' }
];

export default function MinimizableDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentNews, setCurrentNews] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentNews(prev => (prev + 1) % news.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Floating Button - Visible quand fermé ou minimisé */}
      {!isOpen && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-shadow"
        >
          <MessageCircle className="w-6 h-6" />
        </motion.button>
      )}

      {/* Minimized State - Conseil/Actualité en bas à gauche */}
      {isMinimized && isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 100, x: -50 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 100, x: -50 }}
          className="fixed bottom-6 left-6 z-40 bg-white border-2 border-orange-500 rounded-xl shadow-lg p-4 w-72 cursor-pointer group hover:shadow-xl transition-shadow"
          onClick={() => setIsMinimized(false)}
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">{news[currentNews].emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-orange-600 uppercase tracking-wide">
                {news[currentNews].title}
              </p>
              <p className="text-sm text-slate-700 mt-1 line-clamp-2 group-hover:underline">
                {news[currentNews].content}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex gap-1">
                  {news.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 rounded-full transition-all ${
                        i === currentNews ? 'w-3 bg-orange-500' : 'w-1 bg-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
              }}
              className="p-1 hover:bg-slate-100 rounded transition-colors shrink-0"
            >
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Dialog Window - Plein écran quand ouvert et pas minimisé */}
      <AnimatePresence>
        {isOpen && !isMinimized && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/30 z-40"
            />

            {/* Dialog Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-4 flex items-center justify-between shrink-0">
                  <div>
                    <h2 className="text-lg font-bold">Support OXCAR</h2>
                    <p className="text-orange-100 text-xs">Nous sommes là pour vous aider</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsMinimized(true)}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                      title="Réduire"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                      title="Fermer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {/* Messages/Content Area */}
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-700 mb-3">Bonjour 👋</p>
                    <p className="text-sm text-slate-600 leading-relaxed mb-3">
                      Bienvenue dans le support OXCAR. Comment pouvons-nous vous aider aujourd'hui?
                    </p>

                    {/* Quick Options */}
                    <div className="space-y-2 mt-4">
                      {[
                        '💰 Question sur les revenus',
                        '📦 Aide avec une annonce',
                        '🚚 Suivi de livraison',
                        '❓ Autre question'
                      ].map((option, i) => (
                        <button
                          key={i}
                          className="w-full text-left px-3 py-2 text-sm bg-white hover:bg-orange-50 border border-slate-200 rounded-lg transition-colors text-slate-700 font-medium"
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message Input Area */}
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-xs font-semibold text-slate-600 mb-2">VOTRE MESSAGE</p>
                    <textarea
                      placeholder="Décrivez votre problème..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
                      rows={3}
                    />
                  </div>
                </div>

                {/* Footer - Sticky */}
                <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex gap-2 shrink-0">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-100 transition-colors"
                  >
                    Fermer
                  </button>
                  <button className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors">
                    Envoyer
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}