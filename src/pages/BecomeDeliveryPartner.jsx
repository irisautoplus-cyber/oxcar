import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Truck, MapPin, DollarSign, Clock, Star, CheckCircle, ArrowRight, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';

export default function BecomeDeliveryPartner() {
  const [user, setUser] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_type: 'moto',
    license_plate: '',
    vehicle_color: '',
    insurance_expiry: '',
    service_zones: 'Abidjan'
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: driverProfile } = useQuery({
    queryKey: ['driver-profile', user?.email],
    queryFn: () => user ? base44.entities.Driver.filter({ user_email: user.email }).then((d) => d?.[0]) : null,
    enabled: !!user
  });

  useEffect(() => {
    if (driverProfile) setIsRegistered(true);
  }, [driverProfile]);

  const registerMutation = useMutation({
    mutationFn: async () => {
      if (!user) return;
      await base44.entities.Driver.create({
        user_email: user.email,
        full_name: user.full_name,
        phone: formData.phone || 'Non fourni',
        vehicle_type: formData.vehicle_type,
        license_plate: formData.license_plate,
        vehicle_color: formData.vehicle_color,
        insurance_expiry: formData.insurance_expiry,
        service_zones: formData.service_zones,
        status: 'pending_approval',
        rating: 4.8,
        total_deliveries: 0,
        is_verified: false
      });
    },
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => window.location.reload(), 2000);
    }
  });

  if (!user) return <div className="p-6 text-center">Chargement...</div>;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Hero */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Truck className="w-8 h-8" />
          <h1 className="text-3xl font-bold">Devenez Livreur OXCAR</h1>
        </div>
        <p className="text-orange-100 text-lg max-w-2xl">Gagnez de l'argent en livrant des colis. Flexible, sans engagement, partout .</p>
      </div>

      {isRegistered ?
      // Already registered
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-8 h-8 text-green-600 shrink-0" />
            <div>
              <h2 className="text-2xl font-bold text-green-900 mb-2">Inscription validée! ✓</h2>
              <p className="text-green-800 mb-4">Votre profil a été enregistré. Vous pouvez maintenant accepter des livraisons.</p>
              <Link to="/delivery" className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-lg">
                Voir les livraisons disponibles <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div> :

      <>
          {/* Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
          { icon: DollarSign, title: 'Revenus', desc: '500-2000 FCFA par livraison' },
          { icon: MapPin, title: 'Flexible', desc: 'Travaillez quand vous voulez' },
          { icon: Clock, title: 'Rapide', desc: 'Paiement sous 24h' },
          { icon: Star, title: 'Évaluation', desc: 'Gagnez des bonus pour la qualité' }].
          map(({ icon: Icon, title, desc }, i) =>
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-6">
                <Icon className="w-8 h-8 text-orange-500 mb-3" />
                <h3 className="font-bold text-slate-800 mb-1">{title}</h3>
                <p className="text-sm text-slate-600">{desc}</p>
              </div>
          )}
          </div>

          {/* Registration Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Inscription rapide</h2>
            
            {success &&
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-green-700">
                ✓ Inscription réussie! Vous serez contacté sous 24h.
              </div>
          }

            <form onSubmit={(e) => {
            e.preventDefault();
            setLoading(true);
            registerMutation.mutate();
          }} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Type de véhicule *</label>
                  <select
                  value={formData.vehicle_type}
                  onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
                  
                    <option value="moto">Moto 🏍️</option>
                    <option value="tricycle">Tricycle 🛺</option>
                    <option value="voiture">Voiture 🚗</option>
                    <option value="camionnette">Camionnette 🚚</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Plaque immatriculation *</label>
                  <Input
                  placeholder="Ex: CI-123456"
                  value={formData.license_plate}
                  onChange={(e) => setFormData({ ...formData, license_plate: e.target.value })}
                  required />
                
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Couleur véhicule</label>
                  <Input
                  placeholder="Blanc, gris, bleu..."
                  value={formData.vehicle_color}
                  onChange={(e) => setFormData({ ...formData, vehicle_color: e.target.value })} />
                
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Assurance valide jusqu'au</label>
                  <Input
                  type="date"
                  value={formData.insurance_expiry}
                  onChange={(e) => setFormData({ ...formData, insurance_expiry: e.target.value })} />
                
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Zones de service *</label>
                  <Input
                  placeholder="Ex: Abidjan, Dakar"
                  value={formData.service_zones}
                  onChange={(e) => setFormData({ ...formData, service_zones: e.target.value })}
                  required />
                
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Vous devez avoir une assurance valide et être âgé de 18+ ans. Votre profil sera validé dans les 24h.
                </p>
              </div>

              <Button
              type="submit"
              disabled={loading || !formData.license_plate || !formData.vehicle_type}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white text-lg font-bold py-3">
              
                {loading ? 'Inscription en cours...' : 'S\'inscrire maintenant'}
              </Button>
            </form>
          </div>

          {/* How it works */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">Comment ça marche</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
            { num: '1', title: 'Inscription', desc: 'Complétez votre profil' },
            { num: '2', title: 'Approbation', desc: 'Sous 24h nous validons' },
            { num: '3', title: 'Acceptez', desc: 'Des livraisons vous seront proposées' },
            { num: '4', title: 'Gagnez', desc: 'Paiement rapide et sûr' }].
            map((step, i) =>
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-6">
                  <div className="text-3xl font-bold text-orange-500 mb-2">{step.num}</div>
                  <h3 className="font-bold text-slate-800 mb-1">{step.title}</h3>
                  <p className="text-sm text-slate-600">{step.desc}</p>
                </div>
            )}
            </div>
          </div>
        </>
      }
    </div>);

}