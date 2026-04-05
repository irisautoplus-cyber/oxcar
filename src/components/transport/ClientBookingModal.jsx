import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Car, Bike, Truck, X, Navigation, Clock, Zap, Coins } from 'lucide-react';

const VEHICLE_TYPES = [
  { key: 'moto', label: 'Moto', icon: Bike, color: 'text-orange-500' },
  { key: 'voiture', label: 'Voiture', icon: Car, color: 'text-blue-500' },
  { key: 'tricycle', label: 'Tricycle', icon: Car, color: 'text-green-500' },
  { key: 'camionnette', label: 'Camionnette', icon: Truck, color: 'text-purple-500' },
];

export default function ClientBookingModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    pickup_address: '',
    dropoff_address: '',
    vehicle_type: 'voiture',
    client_name: '',
    contact_phone: '',
    notes: '',
    payment_method: 'a_la_livraison',
    estimated_price: '',
  });
  const [estimation, setEstimation] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState(null);
  const [walletError, setWalletError] = useState(null);

  const set = (k, v) => {
    setForm(p => ({ ...p, [k]: v }));
    if (k === 'payment_method' && v === 'wallet') loadWallet();
  };

  const loadWallet = async () => {
    try {
      const user = await base44.auth.me();
      const wallets = await base44.entities.Wallet.filter({ user_email: user.email });
      setWalletBalance(wallets?.[0]?.balance ?? 0);
    } catch {
      setWalletBalance(0);
    }
  };

  const handleEstimate = async () => {
    if (!form.pickup_address || !form.dropoff_address) return;
    setEstimating(true);
    try {
      const res = await base44.functions.invoke('estimateTrip', {
        pickup_address: form.pickup_address,
        dropoff_address: form.dropoff_address,
        vehicle_type: form.vehicle_type,
      });
      setEstimation(res.data);
      if (res.data?.cost && !form.estimated_price) {
        set('estimated_price', res.data.cost);
      }
    } catch {}
    setEstimating(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setWalletError(null);
    const price = form.estimated_price ? Number(form.estimated_price) : 0;

    // Paiement par wallet : vérifier et déduire le solde
    if (form.payment_method === 'wallet') {
      const user = await base44.auth.me();
      const wallets = await base44.entities.Wallet.filter({ user_email: user.email });
      const wallet = wallets?.[0];
      if (!wallet || wallet.balance < price) {
        setWalletError(`Solde insuffisant (${wallet?.balance ?? 0} crédits, besoin de ${price})`);
        return;
      }
      setLoading(true);
      await base44.entities.Wallet.update(wallet.id, {
        balance: wallet.balance - price,
        total_spent: (wallet.total_spent || 0) + price,
      });
    } else {
      setLoading(true);
    }

    const req = await base44.entities.TaxiRequest.create({
      ...form,
      estimated_price: price || undefined,
      status: 'en_attente',
    });
    setLoading(false);
    onSuccess?.(req);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl overflow-hidden shadow-2xl">

        {/* Header noir InDrive */}
        <div className="bg-black px-5 pt-5 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                <Car className="w-4 h-4 text-black" />
              </div>
              <span className="text-white font-bold text-lg">OXCAR</span>
              <span className="text-xs text-yellow-400 font-medium ml-1">inDrive model</span>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Inputs itinéraire */}
          <div className="bg-slate-900 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-0.5 h-6 bg-slate-600" />
                <div className="w-3 h-3 rounded-full bg-white border-2 border-slate-400" />
              </div>
              <div className="flex-1 space-y-2">
                <input
                  value={form.pickup_address}
                  onChange={e => set('pickup_address', e.target.value)}
                  onBlur={handleEstimate}
                  placeholder="Point de départ"
                  required
                  className="w-full bg-slate-800 text-white text-sm px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-yellow-400 placeholder:text-slate-500"
                />
                <input
                  value={form.dropoff_address}
                  onChange={e => set('dropoff_address', e.target.value)}
                  onBlur={handleEstimate}
                  placeholder="Destination"
                  required
                  className="w-full bg-slate-800 text-white text-sm px-3 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-yellow-400 placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4 max-h-[60vh] overflow-y-auto">

          {/* Estimation */}
          {estimating && (
            <div className="flex items-center gap-2 text-slate-500 text-sm animate-pulse">
              <div className="w-4 h-4 border-2 border-slate-300 border-t-orange-500 rounded-full animate-spin" />
              Calcul de l'itinéraire...
            </div>
          )}
          {estimation && (
            <div className="bg-slate-50 rounded-2xl p-3 flex gap-3">
              <div className="flex-1 text-center">
                <Navigation className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                <p className="text-sm font-bold">{estimation.distance} km</p>
                <p className="text-xs text-slate-500">Distance</p>
              </div>
              <div className="flex-1 text-center">
                <Clock className="w-4 h-4 text-orange-500 mx-auto mb-1" />
                <p className="text-sm font-bold">{estimation.duration} min</p>
                <p className="text-xs text-slate-500">Durée</p>
              </div>
              <div className="flex-1 text-center">
                <Zap className="w-4 h-4 text-green-500 mx-auto mb-1" />
                <p className="text-sm font-bold">{estimation.cost} FCFA</p>
                <p className="text-xs text-slate-500">Estimation</p>
              </div>
            </div>
          )}

          {/* Type de véhicule */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Type de véhicule</p>
            <div className="grid grid-cols-4 gap-2">
              {VEHICLE_TYPES.map(({ key, label, icon: Icon, color }) => (
                <button key={key} type="button"
                  onClick={() => { set('vehicle_type', key); setTimeout(handleEstimate, 100); }}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all ${form.vehicle_type === key ? 'border-black bg-black text-white' : 'border-slate-200 text-slate-600'}`}
                >
                  <Icon className={`w-5 h-5 ${form.vehicle_type === key ? 'text-yellow-400' : color}`} />
                  <span className="text-xs font-semibold">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prix proposé — cœur du modèle InDrive */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-1.5">Votre offre de prix</p>
            <div className="relative">
              <input
                type="number"
                value={form.estimated_price}
                onChange={e => set('estimated_price', e.target.value)}
                placeholder="Ex: 2000"
                required
                className="w-full border-2 border-slate-200 focus:border-black rounded-2xl px-4 py-3 text-lg font-bold outline-none transition-colors"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-sm">FCFA</span>
            </div>
            <p className="text-xs text-orange-500 mt-1.5 font-medium">💡 Les chauffeurs verront votre offre et pourront proposer un contre-prix</p>
          </div>

          {/* Infos contact */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-1.5">Votre nom</p>
              <input value={form.client_name} onChange={e => set('client_name', e.target.value)} placeholder="Prénom"
                className="w-full border-2 border-slate-200 focus:border-black rounded-2xl px-3 py-2.5 text-sm outline-none" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-1.5">Téléphone *</p>
              <input value={form.contact_phone} onChange={e => set('contact_phone', e.target.value)} placeholder="07 XX XX XX" required
                className="w-full border-2 border-slate-200 focus:border-black rounded-2xl px-3 py-2.5 text-sm outline-none" />
            </div>
          </div>

          {/* Paiement */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Paiement</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'a_la_livraison', label: 'Espèces', emoji: '💵' },
                { key: 'carte', label: 'Carte bancaire', emoji: '💳' },
                { key: 'mobile_money', label: 'Mobile Money', emoji: '📱' },
                { key: 'wave', label: 'Wave', emoji: '🌊' },
                { key: 'wallet', label: 'Wallet crédits', emoji: '🪙' },
              ].map(({ key, label, emoji }) => (
                <button key={key} type="button" onClick={() => set('payment_method', key)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all ${form.payment_method === key ? 'border-black bg-black text-white' : 'border-slate-200'}`}
                >
                  <span className="text-xl">{emoji}</span>
                  <span className={`text-xs font-semibold text-center leading-tight ${form.payment_method === key ? 'text-white' : 'text-slate-600'}`}>{label}</span>
                </button>
              ))}
            {form.payment_method === 'wallet' && (
              <div className="col-span-2 mt-1 text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2 flex items-center gap-2">
                <Coins className="w-4 h-4 text-yellow-500 shrink-0" />
                {walletBalance !== null
                  ? <span>Solde disponible : <strong className="text-slate-800">{walletBalance} crédits</strong></span>
                  : <span>Chargement du solde...</span>}
              </div>
            )}
            {walletError && (
              <p className="col-span-2 text-xs text-red-500 font-medium mt-1">{walletError}</p>
            )}
            </div>
          </div>

          {/* Note */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-1.5">Note (optionnel)</p>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Ex: appeler à l'arrivée..."
              rows={2} className="w-full border-2 border-slate-200 focus:border-black rounded-2xl px-3 py-2.5 text-sm outline-none resize-none" />
          </div>

          <button type="submit" disabled={loading || !form.pickup_address || !form.dropoff_address || !form.contact_phone || !form.estimated_price}
            className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-black font-black text-base py-4 rounded-2xl transition-colors flex items-center justify-center gap-2"
          >
            {loading
              ? <><div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> Publication...</>
              : <><Car className="w-5 h-5" /> Publier ma demande</>
            }
          </button>
        </form>
      </div>
    </div>
  );
}