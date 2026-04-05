import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Package, MapPin, Navigation, Clock, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Delivery() {
  const [form, setForm] = useState({
    pickup: '',
    destination: '',
    packageType: 'small',
    description: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.entities.TaxiRequest.create({
        pickup_address: form.pickup,
        dropoff_address: form.destination,
        vehicle_type: form.packageType === 'large' ? 'camionnette' : 'voiture',
        status: 'en_attente',
        notes: `Livraison: ${form.description}`,
        contact_phone: form.phone,
      });
      setSubmitted(true);
      setForm({ pickup: '', destination: '', packageType: 'small', description: '', phone: '' });
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-2">
        <Package className="w-8 h-8 text-blue-500" /> Livraison
      </h1>

      {submitted && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 text-green-700">
          ✓ Demande de livraison créée ! Un livreur vous contactera bientôt.
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-bold text-slate-700 mb-2 block">Point de départ</label>
              <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
                <Navigation className="w-5 h-5 text-slate-400" />
                <input
                  name="pickup"
                  value={form.pickup}
                  onChange={handleChange}
                  placeholder="Adresse de départ"
                  className="flex-1 bg-transparent outline-none text-slate-800"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-slate-700 mb-2 block">Destination</label>
              <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
                <MapPin className="w-5 h-5 text-slate-400" />
                <input
                  name="destination"
                  value={form.destination}
                  onChange={handleChange}
                  placeholder="Adresse de destination"
                  className="flex-1 bg-transparent outline-none text-slate-800"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Taille du colis</label>
            <select
              name="packageType"
              value={form.packageType}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400">
              <option value="small">Petit (jusqu'à 5kg)</option>
              <option value="medium">Moyen (5 à 20kg)</option>
              <option value="large">Grand (20 à 50kg)</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Description du colis</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Décrivez votre colis..."
              rows="3"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400 resize-none"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Téléphone</label>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="Votre téléphone"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white">
            {loading ? 'Création...' : 'Créer une demande de livraison'}
          </Button>
        </form>
      </div>
    </div>
  );
}