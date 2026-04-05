import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, AlertCircle, HelpCircle, MessageSquare, Zap, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';

interface FormData {
  name: string;
  email: string;
  phone: string;
  category: string;
  subject: string;
  message: string;
  priority: string;
  company: string;
}

export default function Contact() {
  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    category: 'support',
    subject: '',
    message: '',
    priority: 'normal',
    company: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof FormData, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await base44.integrations.Core.SendEmail({
        to: 'irisfundgroup@gmail.com',
        subject: `[${form.category.toUpperCase()}] ${form.subject}`,
        body: `Nom: ${form.name}\nEmail: ${form.email}\nTéléphone: ${form.phone}\nEntreprise: ${form.company || 'Non renseignée'}\nPriorité: ${form.priority}\n\nMessage:\n${form.message}`
      });
      setSuccess(true);
      setForm({ name: '', email: '', phone: '', category: 'support', subject: '', message: '', priority: 'normal', company: '' });
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError('Erreur lors de l\'envoi. Essayez de nouveau.');
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-16 px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto text-center">
          
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Nous contacter</h1>
          <p className="text-blue-100 text-lg">Nous sommes là pour vous aider. Envoyez-nous un message et nous vous répondrons dans les 24h.</p>
        </motion.div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Info Cards */}
          {[
          { icon: Mail, title: 'Email', content: 'irisfundgroup@gmail.com', desc: 'Pour les questions générales' },
          { icon: Phone, title: 'WhatsApp', content: '+225 0101481226', desc: 'WhatsApp uniquement' },
          { icon: Clock, title: 'Heures', content: '24/7', desc: 'Support disponible' }].
          map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-xl border border-slate-200 p-6 text-center hover:shadow-lg transition-shadow">
                
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-bold text-slate-800 mb-1">{item.title}</h3>
                <p className="text-blue-600 font-semibold text-sm mb-1">{item.content}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </motion.div>);

          })}
        </div>

        {/* Comment pouvons-nous vous aider */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Comment pouvons-nous vous aider?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: HelpCircle, title: 'Questions générales', desc: 'Support sur l\'utilisation de la plateforme' },
              { icon: Zap, title: 'Problèmes techniques', desc: 'Erreurs, bugs ou dysfonctionnements' },
              { icon: MessageSquare, title: 'Feedback', desc: 'Vos suggestions pour améliorer OXCAR' },
              { icon: Shield, title: 'Sécurité/Fraude', desc: 'Signaler un problème de sécurité' }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => set('category', ['support', 'support', 'autre', 'reclamation'][i])}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    form.category === ['support', 'support', 'autre', 'reclamation'][i]
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}>
                  <Icon className="w-6 h-6 text-blue-600 mb-2" />
                  <h3 className="font-semibold text-slate-800 text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-200 p-8 md:p-12 shadow-lg">
          
          <h2 className="text-3xl font-bold text-slate-800 mb-8">Envoyez-nous un message</h2>

          {success &&
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            
              <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-green-800">Message envoyé!</p>
                <p className="text-sm text-green-700">Nous vous répondrons bientôt.</p>
              </div>
            </motion.div>
          }

          {error &&
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-800">Erreur</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </motion.div>
          }

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nom complet *</label>
                {/* @ts-ignore */}
                <Input
                  value={form.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('name', e.target.value)}
                  placeholder="Votre nom"
                  required />
                
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email *</label>
                {/* @ts-ignore */}
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('email', e.target.value)}
                  placeholder="votre@email.com"
                  required />
                
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Téléphone</label>
                {/* @ts-ignore */}
                <Input
                  type="tel"
                  value={form.phone}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('phone', e.target.value)}
                  placeholder="+225 ..." />
                
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Entreprise</label>
                {/* @ts-ignore */}
                <Input
                  value={form.company}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('company', e.target.value)}
                  placeholder="Nom de votre entreprise" />
                
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Catégorie *</label>
                <select
                  value={form.category}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('category', e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  
                  <option value="support">Support technique</option>
                  <option value="commercial">Demande commerciale</option>
                  <option value="partenariat">Partenariat</option>
                  <option value="reclamation">Réclamation</option>
                  <option value="autre">Autre</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Priorité</label>
                <select
                  value={form.priority}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => set('priority', e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  
                  <option value="basse">Basse</option>
                  <option value="normal">Normal</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Sujet *</label>
              {/* @ts-ignore */}
              <Input
                value={form.subject}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => set('subject', e.target.value)}
                placeholder="Objet de votre message"
                required />
              
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Message *</label>
              {/* @ts-ignore */}
              <Textarea
                value={form.message}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => set('message', e.target.value)}
                placeholder="Décrivez votre demande en détail..."
                required
                rows={6} />
              
            </div>

            {/* @ts-ignore */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 flex items-center justify-center gap-2">
              
              <Send className="w-4 h-4" />
              {loading ? 'Envoi en cours...' : 'Envoyer le message'}
            </Button>
          </form>
        </motion.div>

        {/* FAQ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-16 bg-slate-50 rounded-2xl p-8">
          
          
          <div className="space-y-4">
            {[
            { q: 'Quel est le délai de réponse?', a: 'Nous répondons généralement dans les 24 heures en semaine.' },
            { q: 'Comment puis-je suivre ma demande?', a: 'Un numéro de suivi vous sera envoyé par email après votre message.' },
            { q: 'Y a-t-il une urgence?', a: 'Marquez votre demande comme "Urgente" et contactez directement le +225 0101481226 via WhatsApp pour une prise en charge immédiate.' }].
            map((item, i) =>
            <div key={i} className="border-l-4 border-blue-500 pl-4">
                
                
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>);

}