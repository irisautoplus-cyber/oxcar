import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Zap, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function PostMission() {
  const [user, setUser] = useState(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [reward, setReward] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        // Redirect if vendor
        if (currentUser?.role === 'vendor' || currentUser?.role === 'admin') {
          window.location.href = '/missions';
        }
      } catch {
        await base44.auth.redirectToLogin();
      }
    };
    getUser();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!description.trim() || !location.trim() || !reward) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    if (parseFloat(reward) < 1000) {
      setError('La rémunération minimale est 1000 FCFA');
      return;
    }

    setLoading(true);
    try {
      // Call AI to generate mission details
      const response = await base44.functions.invoke('generateMissionDetails', {
        description,
        location,
        reward: parseFloat(reward),
        client_name: user.full_name,
        client_email: user.email,
      });

      if (response.data?.mission_id) {
        setSuccess(true);
        setDescription('');
        setLocation('');
        setReward('');
        setTimeout(() => {
          window.location.href = '/missions';
        }, 2000);
      } else {
        setError('Erreur lors de la création de la mission');
      }
    } catch (err) {
      setError('Erreur: ' + err.message);
      console.error(err);
    }
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✓</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Mission créée !</h1>
          <p className="text-slate-600 mb-6">
            Notre IA a généré les détails de votre mission. Elle apparaîtra bientôt dans la liste.
          </p>
          <Button className="bg-orange-500 hover:bg-orange-600">
            Redirection en cours...
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2 mb-2">
            <Plus className="w-8 h-8 text-orange-500" />
            Poster une mission
          </h1>
          <p className="text-slate-600">Décrivez votre tâche et notre IA générera les détails automatiquement</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Description */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">
                Décrivez votre mission *
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Je besoin d'aide pour peindre les murs de mon salon. C'est un appartement de 50 m², il y a 3 murs à peindre en blanc..."
                rows="5"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400 resize-none"
                disabled={loading}
              />
              <p className="text-xs text-slate-500 mt-2">
                Plus votre description est détaillée, mieux l'IA générera les informations
              </p>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">
                Localisation *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex: Plateau, Abidjan ou Cocody"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400"
                disabled={loading}
              />
            </div>

            {/* Reward */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">
                Budget / Rémunération proposée (FCFA) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={reward}
                  onChange={(e) => setReward(e.target.value)}
                  placeholder="Ex: 50000"
                  min="1000"
                  step="1000"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400 pr-12"
                  disabled={loading}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">FCFA</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Minimum 1000 FCFA</p>
            </div>

            {/* Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
              <Zap className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-semibold mb-1">✨ Fonctionnement</p>
                <p>Notre IA analysera votre description et génèrera automatiquement :</p>
                <ul className="mt-2 space-y-1 ml-4 text-xs">
                  <li>• Un titre attrayant</li>
                  <li>• La catégorie appropriée</li>
                  <li>• La durée estimée</li>
                  <li>• Les compétences requises</li>
                </ul>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3 text-sm text-red-700">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 font-bold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Génération en cours...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 mr-2" />
                  Poster ma mission
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Tips */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-bold text-slate-800 mb-3">💡 Conseils pour de meilleures propositions</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>✓ Soyez spécifique sur ce que vous demandez</li>
            <li>✓ Mentionnez les contraintes ou urgences</li>
            <li>✓ Décrivez les compétences souhaitées</li>
            <li>✓ Indiquez le budget réaliste pour la région</li>
          </ul>
        </div>
      </div>
    </div>
  );
}