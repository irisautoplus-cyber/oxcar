import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { X } from 'lucide-react';

const ICONS = ['BookOpen', 'ShoppingBag', 'TrendingUp', 'Users', 'Zap', 'TrendingUp'];
const COLORS = {
  'text-blue-600': 'Bleu',
  'text-green-600': 'Vert',
  'text-purple-600': 'Violet',
  'text-orange-600': 'Orange',
  'text-red-600': 'Rouge',
  'text-yellow-600': 'Jaune',
};
const BG_COLORS = {
  'bg-blue-50': 'Bleu clair',
  'bg-green-50': 'Vert clair',
  'bg-purple-50': 'Violet clair',
  'bg-orange-50': 'Orange clair',
  'bg-red-50': 'Rouge clair',
  'bg-yellow-50': 'Jaune clair',
};

export default function AddTutorialModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    videoId: '',
    icon: 'BookOpen',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    steps: '',
    order: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const stepsList = form.steps
        .split('\n')
        .map(s => s.trim())
        .filter(s => s);

      await base44.entities.Tutorial.create({
        title: form.title,
        description: form.description,
        videoId: form.videoId || null,
        icon: form.icon,
        color: form.color,
        bgColor: form.bgColor,
        steps: stepsList,
        order: parseInt(form.order),
      });

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-800">Ajouter un tutoriel</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Titre *</label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="ex: Bien démarrer sur OXCAR"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description *</label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Courte description du tutoriel"
              rows={2}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">ID YouTube</label>
            <Input
              value={form.videoId}
              onChange={(e) => setForm({ ...form, videoId: e.target.value })}
              placeholder="ex: dQw4w9WgXcQ"
              helperText="Laissez vide si pas de vidéo"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Couleur icône</label>
              <select
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-orange-400"
              >
                {Object.entries(COLORS).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Couleur fond</label>
              <select
                value={form.bgColor}
                onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-orange-400"
              >
                {Object.entries(BG_COLORS).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Étapes (une par ligne)
            </label>
            <Textarea
              value={form.steps}
              onChange={(e) => setForm({ ...form, steps: e.target.value })}
              placeholder="Étape 1&#10;Étape 2&#10;Étape 3"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Ordre d'affichage</label>
            <Input
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              min="0"
            />
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t border-slate-200">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600">
              {loading ? 'Création...' : 'Créer tutoriel'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}