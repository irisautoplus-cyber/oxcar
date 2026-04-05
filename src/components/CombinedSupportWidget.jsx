import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Send, ChevronDown, MessageCircle, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const categoryConfig = {
  acheteur: { label: '🛒 Acheteur', color: 'from-blue-500 to-blue-600' },
  vendeur: { label: '📦 Vendeur', color: 'from-green-500 to-green-600' },
  prestataire: { label: '🔧 Prestataire', color: 'from-purple-500 to-purple-600' }
};

export default function CombinedSupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('help');
  const [loadingHelp, setLoadingHelp] = useState(false);
  const [loadingLead, setLoadingLead] = useState(false);
  const [successHelp, setSuccessHelp] = useState(false);
  const [successLead, setSuccessLead] = useState(false);

  const [helpForm, setHelpForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [leadForm, setLeadForm] = useState({ name: '', email: '', phone: '', category: 'acheteur', message: '', country: '' });

  const handleHelpSubmit = async (e) => {
    e.preventDefault();
    setLoadingHelp(true);
    try {
      await base44.integrations.Core.SendEmail({
        to: 'support@oxcar.local',
        subject: `[Besoin d'aide] ${helpForm.subject}`,
        body: `Nom: ${helpForm.name}\nEmail: ${helpForm.email}\n\nMessage:\n${helpForm.message}`
      });
      setSuccessHelp(true);
      setHelpForm({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSuccessHelp(false), 3000);
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de l\'envoi');
    }
    setLoadingHelp(false);
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setLoadingLead(true);
    try {
      await base44.entities.Lead.create({
        name: leadForm.name,
        email: leadForm.email,
        phone: leadForm.phone,
        category: leadForm.category,
        message: leadForm.message,
        country: leadForm.country || 'Non spécifié'
      });
      setSuccessLead(true);
      setLeadForm({ name: '', email: '', phone: '', category: 'acheteur', message: '', country: '' });
      setTimeout(() => setSuccessLead(false), 3000);
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de l\'envoi');
    }
    setLoadingLead(false);
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div className="fixed top-6 right-6 z-40 w-96 max-w-[calc(100vw-48px)]">
        {/* Closed State */}
        {!isOpen ? null : (

















        /* Expanded State */
        <motion.div
          key="form"
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          
            {/* Header with Tabs */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Nous contacter</h3>
                <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-2">
                <button
                onClick={() => setActiveTab('help')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'help' ?
                'bg-orange-500 text-white' :
                'bg-white/10 text-white/70 hover:text-white'}`
                }>
                
                  <MessageCircle className="w-4 h-4" />
                  Besoin d'aide?
                </button>
                <button
                onClick={() => setActiveTab('lead')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'lead' ?
                'bg-green-500 text-white' :
                'bg-white/10 text-white/70 hover:text-white'}`
                }>
                
                  <Users className="w-4 h-4" />
                  Qui êtes-vous?
                </button>
              </div>
            </div>

            {/* Content - Help Tab */}
            {activeTab === 'help' &&
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={handleHelpSubmit}
            className="p-4 space-y-3">
            
                {successHelp &&
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm text-center">
                    ✓ Message envoyé! Nous vous répondrons bientôt.
                  </div>
            }

                <Input
              placeholder="Votre nom"
              value={helpForm.name}
              onChange={(e) => setHelpForm({ ...helpForm, name: e.target.value })}
              required
              className="text-sm" />
            

                <Input
              type="email"
              placeholder="Votre email"
              value={helpForm.email}
              onChange={(e) => setHelpForm({ ...helpForm, email: e.target.value })}
              required
              className="text-sm" />
            

                <Input
              placeholder="Sujet"
              value={helpForm.subject}
              onChange={(e) => setHelpForm({ ...helpForm, subject: e.target.value })}
              required
              className="text-sm" />
            

                <textarea
              placeholder="Décrivez votre problème..."
              value={helpForm.message}
              onChange={(e) => setHelpForm({ ...helpForm, message: e.target.value })}
              required
              rows="3"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none text-sm" />
            

                <Button
              type="submit"
              disabled={loadingHelp}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center gap-2">
              
                  <Send className="w-4 h-4" />
                  {loadingHelp ? 'Envoi...' : 'Envoyer'}
                </Button>
              </motion.form>
          }

            {/* Content - Lead Tab */}
            {activeTab === 'lead' &&
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={handleLeadSubmit}
            className="p-4 space-y-3">
            
                {successLead &&
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm text-center">
                    ✓ Merci! Nous vous contactons bientôt.
                  </div>
            }

                <select
              value={leadForm.category}
              onChange={(e) => setLeadForm({ ...leadForm, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              
                  <option value="acheteur">🛒 Acheteur</option>
                  <option value="vendeur">📦 Vendeur</option>
                  <option value="prestataire">🔧 Prestataire</option>
                </select>

                <Input
              placeholder="Votre nom"
              value={leadForm.name}
              onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
              required
              className="text-sm" />
            

                <Input
              type="email"
              placeholder="Votre email"
              value={leadForm.email}
              onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
              required
              className="text-sm" />
            

                <Input
              type="tel"
              placeholder="Téléphone"
              value={leadForm.phone}
              onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
              className="text-sm" />
            

                <Input
              placeholder="Pays"
              value={leadForm.country}
              onChange={(e) => setLeadForm({ ...leadForm, country: e.target.value })}
              className="text-sm" />
            

                <textarea
              placeholder="Dites-nous ce qui vous intéresse..."
              value={leadForm.message}
              onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })}
              rows="2"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none text-sm" />
            

                <Button
              type="submit"
              disabled={loadingLead}
              className="w-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2">
              
                  <Send className="w-4 h-4" />
                  {loadingLead ? 'Envoi...' : 'Envoyer'}
                </Button>
              </motion.form>
          }

            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-200 p-3 text-center">
              <p className="text-xs text-slate-500">
                Réponse garantie en 24h · Support 24/7
              </p>
            </div>
          </motion.div>)
        }
      </motion.div>
    </AnimatePresence>);

}