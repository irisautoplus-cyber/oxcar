import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Mail, MessageSquare, Clock, Building2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Link } from 'react-router-dom';

export default function Support() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await base44.integrations.Core.SendEmail({
        to: 'irisfundgroup@gmail.com',
        subject: `[OXCAR] ${form.subject}`,
        body: `De: ${form.name} (${form.email})\n\n${form.message}`,
        from_name: 'Support OXCAR'
      });
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      setError('Erreur lors de l\'envoi. Essayez de nouveau.');
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center gap-2 text-orange-400 text-sm font-semibold mb-3">
          <Building2 className="w-4 h-4" />
          <span>IRISFUNDGROUP</span>
        </div>
        <h1 className="text-3xl font-bold mb-3">Comment nous contacter</h1>
        <p className="text-slate-300 leading-relaxed max-w-2xl">
          OXCAR est exploité par <strong className="text-white">IRISFUNDGROUP</strong>. Vous pouvez nous contacter pour toutes questions d'assistance à l'utilisation OXCAR en remplissant le formulaire ci-dessous.
        </p>
      </div>

      {/* Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <ExternalLink className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          Si vous souhaitez <strong>passer une annonce</strong>, n'utilisez pas ce formulaire mais{' '}
          <Link to="/marketplace" className="text-amber-700 font-bold underline hover:text-amber-900">cliquez ici</Link>.
        </p>
      </div>

      {/* Info cards */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-8 space-y-2">
        <p className="text-sm text-blue-800">
          🛠️ Notre équipe répond sur les questions d'ordre <strong>technique, administratif et commercial</strong> concernant l'ensemble de nos services OXCAR.
        </p>
        <p className="text-sm text-blue-700 flex items-center gap-2">
          <Clock className="w-4 h-4 shrink-0" />
          Les réponses se font dans un <strong>délai de 72 heures en moyenne</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Email */}
        <a href="mailto:irisfundgroup@gmail.com" className="bg-white rounded-xl border border-slate-200 p-6 hover:border-orange-300 hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
            <Mail className="w-6 h-6 text-orange-500" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-1">Email</h3>
          <p className="text-sm text-slate-600 mb-3">Envoyez-nous un email</p>
          <p className="text-orange-600 font-medium text-sm">irisfundgroup@gmail.com</p>
        </a>

        {/* Temps de réponse */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Clock className="w-6 h-6 text-blue-500" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-1">Temps de réponse</h3>
          <p className="text-sm text-slate-600 mb-3">Nous répondons en</p>
          <p className="text-blue-600 font-medium text-sm">72 heures en moyenne</p>
        </div>

        {/* Chat Support */}
        <a href="mailto:irisfundgroup@gmail.com?subject=Demande%20de%20chat%20support" className="bg-white rounded-xl border border-slate-200 p-6 hover:border-green-300 hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <MessageSquare className="w-6 h-6 text-green-500" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-1">Chat Support</h3>
          <p className="text-sm text-slate-600 mb-3">Besoin d'aide immédiate?</p>
          <p className="text-green-600 font-medium text-sm">Contactez-nous</p>
        </a>
      </div>

      {/* Contact Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Formulaire de contact</h2>
        
        {submitted && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-green-700 text-sm">
            ✓ Merci! Votre message a été envoyé. Nous vous répondrons bientôt.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700 text-sm">
            ✕ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label className="text-slate-700">Nom *</Label>
              <Input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Votre nom"
                required
                className="mt-2"
              />
            </div>
            <div>
              <Label className="text-slate-700">Email *</Label>
              <Input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="votre@email.com"
                required
                className="mt-2"
              />
            </div>
          </div>

          <div>
            <Label className="text-slate-700">Sujet *</Label>
            <Input
              value={form.subject}
              onChange={e => set('subject', e.target.value)}
              placeholder="Objet de votre message"
              required
              className="mt-2"
            />
          </div>

          <div>
            <Label className="text-slate-700">Message *</Label>
            <Textarea
              value={form.message}
              onChange={e => set('message', e.target.value)}
              placeholder="Décrivez votre question ou problème..."
              required
              rows={5}
              className="mt-2"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white"
          >
            {loading ? 'Envoi...' : 'Envoyer le message'}
          </Button>
        </form>
      </div>

      {/* FAQ Section */}
      <div className="mt-12 bg-slate-50 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Questions fréquentes</h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-slate-800 mb-2">Quel est le temps de réponse?</h3>
            <p className="text-slate-600 text-sm">Nous répondons généralement dans les 24 à 48 heures pendant les jours ouvrables.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 mb-2">Comment puis-je suivre ma demande?</h3>
            <p className="text-slate-600 text-sm">Un numéro de suivi vous sera envoyé par email après votre message.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 mb-2">Y a-t-il un support par téléphone?</h3>
            <p className="text-slate-600 text-sm">Actuellement, nous supportons les demandes par email et formulaire. Contactez-nous pour plus d'informations.</p>
          </div>
        </div>
      </div>
    </div>
  );
}