import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Package, Clock, DollarSign, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

export default function OrderDelivery() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    pickup_address: '',
    dropoff_address: '',
    package_description: '',
    vehicle_type: 'voiture',
    estimated_distance: '',
    payment_method: 'a_la_livraison'
  });
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: deliveries = [] } = useQuery({
    queryKey: ['my-deliveries', user?.email],
    queryFn: () => user ? base44.entities.TaxiRequest.filter({ 
      contact_phone: user.full_name 
    }, '-created_date', 50) : [],
    enabled: !!user,
    refetchInterval: 5000
  });

  const createDeliveryMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.TaxiRequest.create({
        client_name: user.full_name,
        contact_phone: user.full_name,
        pickup_address: formData.pickup_address,
        dropoff_address: formData.dropoff_address,
        vehicle_type: formData.vehicle_type,
        status: 'en_attente',
        payment_method: formData.payment_method,
        notes: `Package: ${formData.package_description}\nDistance estimée: ${formData.estimated_distance}km`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-deliveries'] });
      setFormData({
        pickup_address: '',
        dropoff_address: '',
        package_description: '',
        vehicle_type: 'voiture',
        estimated_distance: '',
        payment_method: 'a_la_livraison'
      });
      setShowForm(false);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    createDeliveryMutation.mutate();
    setLoading(false);
  };

  if (!user) return <div className="p-6 text-center">Chargement...</div>;

  const statusConfig = {
    'en_attente': { label: 'En attente', color: 'bg-yellow-100', icon: Clock, text: 'text-yellow-700' },
    'acceptée': { label: 'Acceptée', color: 'bg-blue-100', icon: CheckCircle, text: 'text-blue-700' },
    'en_cours': { label: 'En cours', color: 'bg-orange-100', icon: Package, text: 'text-orange-700' },
    'terminée': { label: 'Livrée', color: 'bg-green-100', icon: CheckCircle, text: 'text-green-700' }
  };

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Package className="w-8 h-8" />
          <h1 className="text-3xl font-bold">Commande de Livraison</h1>
        </div>
        <p className="text-blue-100 text-lg">Demandez une livraison rapide et fiable partout en Afrique</p>
      </div>

      {/* New Order Button */}
      {!showForm && (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white text-lg font-bold py-4"
        >
          + Nouvelle commande
        </Button>
      )}

      {/* Order Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-200 p-8"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Nouvelle commande</h2>
            <button
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-600 text-xl"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Adresse de départ *</label>
              <Input
                placeholder="Ex: Abidjan, Plateau, rue de l'école"
                value={formData.pickup_address}
                onChange={(e) => setFormData({ ...formData, pickup_address: e.target.value })}
                required
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Adresse de destination *</label>
              <Input
                placeholder="Ex: Abidjan, Cocody, zone 3"
                value={formData.dropoff_address}
                onChange={(e) => setFormData({ ...formData, dropoff_address: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Description du colis *</label>
                <Input
                  placeholder="Documents, nourriture, électronique..."
                  value={formData.package_description}
                  onChange={(e) => setFormData({ ...formData, package_description: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Distance estimée (km)</label>
                <Input
                  type="number"
                  placeholder="Ex: 5"
                  value={formData.estimated_distance}
                  onChange={(e) => setFormData({ ...formData, estimated_distance: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Type de véhicule *</label>
                <select
                  value={formData.vehicle_type}
                  onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="moto">Moto 🏍️ (rapide)</option>
                  <option value="tricycle">Tricycle 🛺</option>
                  <option value="voiture">Voiture 🚗 (standard)</option>
                  <option value="camionnette">Camionnette 🚚 (gros volumes)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Mode de paiement *</label>
                <select
                  value={formData.payment_method}
                  onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="a_la_livraison">À la livraison 💵</option>
                  <option value="mobile_money">Mobile Money</option>
                  <option value="wave">Wave</option>
                  <option value="carte">Carte bancaire</option>
                </select>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Tarif estimé:</strong> {formData.estimated_distance ? `${Math.ceil(formData.estimated_distance * 1000)} FCFA` : 'Veuillez indiquer la distance'}
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={loading || !formData.pickup_address || !formData.dropoff_address}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
              >
                {loading ? 'Création...' : 'Créer la commande'}
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Deliveries List */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Mes commandes</h2>
        {deliveries.length === 0 ? (
          <div className="bg-slate-50 rounded-xl border border-dashed border-slate-300 p-12 text-center">
            <Package className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 font-medium">Aucune commande</p>
            <p className="text-sm text-slate-400 mt-1">Créez votre première livraison</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {deliveries.map(delivery => {
              const status = statusConfig[delivery.status] || statusConfig['en_attente'];
              const StatusIcon = status.icon;
              return (
                <motion.div
                  key={delivery.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <StatusIcon className={`w-5 h-5 ${status.text}`} />
                        <span className={`text-sm font-bold px-3 py-1 rounded-full ${status.color} ${status.text}`}>
                          {status.label}
                        </span>
                      </div>
                      <p className="text-slate-500 text-sm">{new Date(delivery.created_date).toLocaleDateString('fr-FR')}</p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-slate-500 uppercase">Départ</p>
                        <p className="font-medium text-slate-800">{delivery.pickup_address}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-green-500 shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-slate-500 uppercase">Destination</p>
                        <p className="font-medium text-slate-800">{delivery.dropoff_address}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock className="w-4 h-4" /> {delivery.vehicle_type}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <DollarSign className="w-4 h-4" /> {delivery.payment_method}
                    </div>
                  </div>

                  {delivery.status !== 'terminée' && (
                    <Button className="w-full bg-blue-500 hover:bg-blue-600 gap-2">
                      <MessageSquare className="w-4 h-4" /> Contacter le livreur
                    </Button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}