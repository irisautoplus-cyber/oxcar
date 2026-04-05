import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { MessageCircle, X, Send, Mail, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ContactSupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await base44.integrations.Core.SendEmail({
        to: 'support@oxcar.local',
        subject: `[Contact] ${formData.subject}`,
        body: `Nom: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
      });

      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => {
        setSuccess(false);
        setIsOpen(false);
      }, 2000);
    } catch (error) {
      console.error('Erreur d\'envoi:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {!isOpen ? (
        <motion.button
          key="button"
          onClick={() => setIsOpen(true)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="fixed bottom-24 right-6 z-40 w-96 max-w-[calc(100vw-48px)] bg-gradient-to-r from-blue-500 to-blue-600 rounded-full p-4 text-white shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center gap-3"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="font-semibold">Besoin d'aide?</span>
        </motion.button>
      ) : (
        <motion.div
          key="form"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="fixed bottom-24 right-6 z-40 w-96 max-w-[calc(100vw-48px)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">Contactez-nous</h3>
              <p className="text-xs text-blue-100">Nous répondons en moins de 24h</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-blue-400 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-2 gap-2 p-4 bg-blue-50 border-b border-blue-100">
            <a href="mailto:support@oxcar.local" className="flex items-center gap-2 text-sm text-blue-700 hover:text-blue-900">
              <Mail className="w-4 h-4" /> support@oxcar.local
            </a>
            <a href="tel:+22509000000" className="flex items-center gap-2 text-sm text-blue-700 hover:text-blue-900">
              <Phone className="w-4 h-4" /> +225 0900 0000
            </a>
          </div>

          {/* Form or Success */}
          {!success ? (
            <form onSubmit={handleSubmit} className="p-4 space-y-3">
              <Input
                placeholder="Votre nom"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="text-sm"
              />
              <Input
                type="email"
                placeholder="Votre email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="text-sm"
              />
              <Input
                placeholder="Sujet"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
                className="text-sm"
              />
              <textarea
                placeholder="Décrivez votre problème..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                rows="3"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
              />
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center gap-2"
              >
                {loading ? 'Envoi...' : <><Send className="w-4 h-4" /> Envoyer</>}
              </Button>
            </form>
          ) : (
            <div className="p-8 text-center space-y-2">
              <div className="text-4xl">✓</div>
              <p className="font-semibold text-green-700">Message envoyé!</p>
              <p className="text-sm text-slate-600">Nous vous répondrons bientôt</p>
            </div>
          )}

          {/* Footer */}
          <div className="bg-slate-50 border-t border-slate-200 p-3 text-center">
            <p className="text-xs text-slate-500">Disponible 24/7 · Réponse rapide garantie</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

}