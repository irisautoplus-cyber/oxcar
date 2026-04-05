import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AddMissionModal({ onClose }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'autre',
    location: '',
    reward: '',
    duration_hours: '',
    required_skills: '',
    deadline: '',
  });

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      await base44.entities.Mission.create({
        ...form,
        reward: parseFloat(form.reward),
        duration_hours: parseFloat(form.duration_hours),
        posting_date: new Date().toISOString(),
        client_name: user.full_name,
        client_email: user.email,
        status: 'available',
      });
      onClose();
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-800">Poster une mission</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Titre *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Ex: Ménage d'appartement"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400"
              required
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Décrivez la mission en détail..."
              rows="4"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400 resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Catégorie *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400">
                <option value="ménage">🧹 Ménage</option>
                <option value="courses">🛒 Courses</option>
                <option value="déménagement">📦 Déménagement</option>
                <option value="bricolage">🔨 Bricolage</option>
                <option value="babysitting">👶 Babysitting</option>
                <option value="jardinage">🌱 Jardinage</option>
                <option value="informatique">💻 Informatique</option>
                <option value="livraison">🚚 Livraison</option>
                <option value="aide_administrative">📋 Aide administrative</option>
                <option value="autre">📌 Autre</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Localisation *</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Ex: Cocody, Abidjan"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Rémunération (FCFA) *</label>
              <input
                name="reward"
                type="number"
                value={form.reward}
                onChange={handleChange}
                placeholder="5000"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400"
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Durée (heures) *</label>
              <input
                name="duration_hours"
                type="number"
                value={form.duration_hours}
                onChange={handleChange}
                placeholder="2"
                step="0.5"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Compétences requises</label>
            <input
              name="required_skills"
              value={form.required_skills}
              onChange={handleChange}
              placeholder="Ex: Expérience en ménage, permis de conduire"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Date limite *</label>
            <input
              name="deadline"
              type="datetime-local"
              value={form.deadline}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold text-white transition-colors">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Création...</> : 'Poster la mission'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}