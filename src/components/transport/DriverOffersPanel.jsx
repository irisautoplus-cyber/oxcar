/**
 * Panneau affiché côté CLIENT pour voir les offres des chauffeurs
 * et en accepter une (modèle InDrive)
 */
import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Phone, CheckCircle, Star, Car, Clock } from 'lucide-react';

export default function DriverOffersPanel({ request, onAccepted }) {
  const [offers, setOffers] = useState([]);
  const [accepting, setAccepting] = useState(null);

  const loadOffers = async () => {
    const data = await base44.entities.DriverOffer.filter({
      taxi_request_id: request.id,
      status: 'pending',
    }, '-created_date', 20);
    setOffers(data);
  };

  useEffect(() => {
    loadOffers();
    // Polling toutes les 5s pour les nouvelles offres
    const interval = setInterval(loadOffers, 5000);
    return () => clearInterval(interval);
  }, [request.id]);

  // Subscription temps réel
  useEffect(() => {
    const unsub = base44.entities.DriverOffer.subscribe((event) => {
      if (event.data?.taxi_request_id === request.id) {
        loadOffers();
      }
    });
    return unsub;
  }, [request.id]);

  const acceptOffer = async (offer) => {
    setAccepting(offer.id);
    // Mettre à jour l'offre
    await base44.entities.DriverOffer.update(offer.id, { status: 'accepted' });
    // Mettre à jour la demande
    await base44.entities.TaxiRequest.update(request.id, {
      status: 'acceptée',
      driver_name: offer.driver_name,
      driver_phone: offer.driver_phone,
      driver_email: offer.driver_email,
      estimated_price: offer.offered_price,
    });
    setAccepting(null);
    onAccepted?.();
  };

  if (offers.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-center">
        <div className="w-8 h-8 border-3 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-sm font-semibold text-yellow-700">En attente des offres chauffeurs...</p>
        <p className="text-xs text-yellow-600 mt-1">Les chauffeurs à proximité voient votre demande et peuvent faire une contre-offre</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-slate-700">
          {offers.length} offre{offers.length > 1 ? 's' : ''} reçue{offers.length > 1 ? 's' : ''}
        </p>
        <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
          🔴 Live
        </span>
      </div>
      {offers.map(offer => (
        <div key={offer.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                {offer.driver_name?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <p className="font-bold text-slate-800 text-sm">{offer.driver_name}</p>
                {offer.vehicle_registration && (
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Car className="w-3 h-3" /> {offer.vehicle_registration}
                  </p>
                )}
                {offer.message && (
                  <p className="text-xs text-slate-600 mt-1 italic">"{offer.message}"</p>
                )}
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xl font-black text-slate-900">{offer.offered_price?.toLocaleString()} <span className="text-sm font-medium text-slate-500">FCFA</span></p>
              {offer.offered_price < request.estimated_price && (
                <span className="text-xs text-green-600 font-semibold">
                  -{Math.round((1 - offer.offered_price / request.estimated_price) * 100)}% vs votre offre
                </span>
              )}
              {offer.offered_price > request.estimated_price && (
                <span className="text-xs text-orange-500 font-semibold">
                  +{Math.round((offer.offered_price / request.estimated_price - 1) * 100)}% vs votre offre
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            {offer.driver_phone && (
              <a href={`tel:${offer.driver_phone}`}
                className="flex items-center gap-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl transition-colors">
                <Phone className="w-3.5 h-3.5" /> Appeler
              </a>
            )}
            <button
              onClick={() => acceptOffer(offer)}
              disabled={!!accepting}
              className="flex-1 flex items-center justify-center gap-2 text-sm font-black bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-black py-2 rounded-xl transition-colors"
            >
              {accepting === offer.id
                ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                : <><CheckCircle className="w-4 h-4" /> Accepter cette offre</>
              }
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}