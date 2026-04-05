/**
 * Tableau de bord CHAUFFEUR — liste les demandes disponibles
 * et permet de faire une offre (modèle InDrive)
 */
import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Clock, Car, Bike, Truck, Send, DollarSign } from 'lucide-react';

const VEHICLE_ICONS = { moto: Bike, voiture: Car, tricycle: Car, camionnette: Truck };

function OfferForm({ request, driverProfile, onDone }) {
  const [price, setPrice] = useState(request.estimated_price || '');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Vérifier si déjà une offre
    const existing = await base44.entities.DriverOffer.filter({
      taxi_request_id: request.id,
      driver_email: driverProfile.user_email,
    });
    if (existing.length > 0) {
      alert('Vous avez déjà fait une offre pour cette course.');
      setLoading(false);
      onDone();
      return;
    }
    await base44.entities.DriverOffer.create({
      taxi_request_id: request.id,
      driver_email: driverProfile.user_email,
      driver_name: driverProfile.full_name,
      driver_phone: driverProfile.phone,
      offered_price: Number(price),
      vehicle_type: driverProfile.vehicle_type,
      message,
      status: 'pending',
    });
    setLoading(false);
    onDone();
  };

  return (
    <form onSubmit={submit} className="mt-3 p-3 bg-yellow-50 rounded-xl border border-yellow-200 space-y-2">
      <p className="text-xs font-bold text-yellow-800 uppercase">Faire une offre</p>
      <p className="text-xs text-slate-600">Client demande : <strong>{request.estimated_price?.toLocaleString()} FCFA</strong></p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            required
            placeholder="Votre prix"
            className="w-full border-2 border-yellow-300 focus:border-yellow-500 rounded-xl px-3 py-2 text-sm font-bold outline-none"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">FCFA</span>
        </div>
        <button type="submit" disabled={loading}
          className="bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-black font-black px-4 py-2 rounded-xl flex items-center gap-1.5 text-sm transition-colors">
          {loading ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
          Envoyer
        </button>
      </div>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
        placeholder="Message optionnel (ex: je suis à 2 min)"
        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
      />
    </form>
  );
}

export default function DriverRequestsBoard({ driverProfile }) {
  const [selectedRequest, setSelectedRequest] = useState(null);

  const { data: requests = [], refetch } = useQuery({
    queryKey: ['available-requests'],
    queryFn: () => base44.entities.TaxiRequest.filter({
      status: 'en_attente',
    }, '-created_date', 30),
    refetchInterval: 10000,
  });

  // Filtrer selon type de véhicule du chauffeur
  const filtered = driverProfile?.vehicle_type
    ? requests.filter(r => !r.vehicle_type || r.vehicle_type === driverProfile.vehicle_type)
    : requests;

  if (!driverProfile) {
    return (
      <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5 text-center">
        <Car className="w-10 h-10 text-orange-300 mx-auto mb-2" />
        <p className="font-semibold text-orange-700">Complétez votre profil conducteur</p>
        <p className="text-sm text-orange-600 mt-1">Rendez-vous dans "Transporteurs" pour créer votre profil</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-800">Courses disponibles</h3>
        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
          {filtered.length} demande{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-10 text-slate-400">
          <Car className="w-12 h-12 mx-auto mb-3 text-slate-200" />
          <p className="font-medium">Aucune demande disponible</p>
          <p className="text-sm mt-1">Les nouvelles demandes apparaissent en temps réel</p>
        </div>
      ) : (
        filtered.map(req => {
          const VIcon = VEHICLE_ICONS[req.vehicle_type] || Car;
          const isSelected = selectedRequest === req.id;
          return (
            <div key={req.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                  <VIcon className="w-5 h-5 text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-800 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                        <span className="truncate">{req.pickup_address}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">→ {req.dropoff_address}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-base font-black text-slate-900">
                        {req.estimated_price?.toLocaleString()} <span className="text-xs font-medium text-slate-500">FCFA</span>
                      </p>
                      <span className="text-xs text-slate-400 flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3" />
                        {new Date(req.created_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  {req.client_name && (
                    <p className="text-xs text-slate-500 mt-1">👤 {req.client_name}</p>
                  )}
                  {req.notes && (
                    <p className="text-xs text-slate-500 mt-0.5 italic">📝 {req.notes}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      req.payment_method === 'a_la_livraison' ? 'bg-green-50 text-green-700' :
                      req.payment_method === 'wave' ? 'bg-blue-50 text-blue-700' :
                      'bg-purple-50 text-purple-700'
                    }`}>
                      {req.payment_method === 'a_la_livraison' ? '💵 Espèces' :
                       req.payment_method === 'wave' ? '🌊 Wave' : '📱 Mobile Money'}
                    </span>
                    <button
                      onClick={() => setSelectedRequest(isSelected ? null : req.id)}
                      className="ml-auto text-xs font-bold bg-yellow-400 hover:bg-yellow-300 text-black px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      {isSelected ? 'Annuler' : 'Faire une offre'}
                    </button>
                  </div>
                </div>
              </div>
              {isSelected && (
                <OfferForm
                  request={req}
                  driverProfile={driverProfile}
                  onDone={() => { setSelectedRequest(null); refetch(); }}
                />
              )}
            </div>
          );
        })
      )}
    </div>
  );
}