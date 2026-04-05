import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Bell, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

const ANNOUNCEMENT_TYPES = [
  { value: 'product', label: '📦 Produit' },
  { value: 'service', label: '🔧 Service' },
  { value: 'opportunity', label: '💼 Opportunité' }
];

const CATEGORIES = {
  product: ['électronique', 'mode', 'alimentation', 'maison', 'beauté', 'sport', 'autre'],
  service: ['livraison', 'plomberie', 'électricité', 'coiffure', 'nettoyage', 'autre'],
  opportunity: ['achat_groupé', 'partenariat', 'franchise', 'investissement', 'emploi', 'autre']
};

export default function SearchAlertManager() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    alert_name: '',
    announcement_type: 'product',
    category: '',
    location: '',
    price_min: 0,
    price_max: 999999,
    frequency: 'immediate'
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ['search-alerts', user?.email],
    queryFn: () => user ? base44.entities.SearchAlert.filter({ user_email: user.email }, '-created_date', 50) : [],
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: () => base44.entities.SearchAlert.create({
      user_email: user.email,
      ...formData
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-alerts'] });
      setFormData({
        alert_name: '',
        announcement_type: 'product',
        category: '',
        location: '',
        price_min: 0,
        price_max: 999999,
        frequency: 'immediate'
      });
      setShowForm(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SearchAlert.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-alerts'] });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: (alert) => base44.entities.SearchAlert.update(alert.id, {
      is_active: !alert.is_active
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-alerts'] });
    }
  });

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bell className="w-6 h-6 text-orange-500" /> Mes alertes de recherche
        </h2>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Nouvelle alerte
        </Button>
      </div>

      {/* Formulaire */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Nom de l'alerte *</label>
              <Input
                placeholder="Ex: Iphones moins de 500k"
                value={formData.alert_name}
                onChange={(e) => setFormData({ ...formData, alert_name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Type *</label>
              <select
                value={formData.announcement_type}
                onChange={(e) => setFormData({ ...formData, announcement_type: e.target.value, category: '' })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {ANNOUNCEMENT_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Catégorie *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Sélectionner...</option>
                {CATEGORIES[formData.announcement_type]?.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Localisation</label>
              <Input
                placeholder="Ex: Abidjan"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Prix min (FCFA)</label>
              <Input
                type="number"
                value={formData.price_min}
                onChange={(e) => setFormData({ ...formData, price_min: parseInt(e.target.value) })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Prix max (FCFA)</label>
              <Input
                type="number"
                value={formData.price_max}
                onChange={(e) => setFormData({ ...formData, price_max: parseInt(e.target.value) })}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Fréquence</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="immediate"
                    checked={formData.frequency === 'immediate'}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  />
                  <span className="text-sm">⚡ Immédiat</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="daily"
                    checked={formData.frequency === 'daily'}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  />
                  <span className="text-sm">📅 Quotidien</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowForm(false)}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!formData.alert_name || !formData.category || createMutation.isPending}
              className="flex-1 bg-orange-500 hover:bg-orange-600"
            >
              {createMutation.isPending ? 'Création...' : 'Créer'}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Liste des alertes */}
      {alerts.length === 0 ? (
        <div className="bg-slate-50 rounded-xl border border-dashed border-slate-300 p-8 text-center">
          <Bell className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p className="text-slate-500 font-medium">Aucune alerte configurée</p>
          <p className="text-sm text-slate-400 mt-1">Créez votre première alerte pour recevoir des notifications</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {alerts.map((alert, idx) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`bg-white rounded-xl border p-4 transition-all ${
                alert.is_active ? 'border-orange-200' : 'border-slate-200 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-slate-800">{alert.alert_name}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      alert.frequency === 'immediate'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {alert.frequency === 'immediate' ? '⚡ Immédiat' : '📅 Quotidien'}
                    </span>
                  </div>
                  
                  <div className="text-sm text-slate-600 space-y-1">
                    <p>📍 {ANNOUNCEMENT_TYPES.find(t => t.value === alert.announcement_type)?.label}</p>
                    <p>🏷️ {alert.category} {alert.location && `- ${alert.location}`}</p>
                    <p>💰 {alert.price_min.toLocaleString()} - {alert.price_max.toLocaleString()} FCFA</p>
                    <p className="text-xs text-slate-500 mt-2">📧 {alert.notification_count} notifications envoyées</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => toggleMutation.mutate(alert)}
                    className={`p-2 rounded-lg transition-colors ${
                      alert.is_active
                        ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title={alert.is_active ? 'Désactiver' : 'Activer'}
                  >
                    {alert.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Supprimer cette alerte?')) {
                        deleteMutation.mutate(alert.id);
                      }
                    }}
                    className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <p>💡 <strong>Astuce:</strong> Les alertes "Immédiat" vous envoient un email dès qu'une annonce correspond à vos critères. Les alertes "Quotidien" vous envoient un digest le soir.</p>
      </div>
    </div>
  );
}