import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Car, MapPin, Navigation, Clock, MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import LiveDriversMap from '../components/transport/LiveDriversMap';
import VehicleCategoryPicker from '../components/transport/VehicleCategoryPicker';
import NegotiationPanel from '../components/transport/NegotiationPanel';
import TransportChat from '../components/TransportChat';

const BASE_PRICES = { eco: 800, confort: 1500, premium: 3000 };

export default function Transport() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('home');
  const [category, setCategory] = useState('confort');
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [confirmedRide, setConfirmedRide] = useState(null);
  const [mapCenter] = useState([5.3364, -4.0267]);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const catPrice = BASE_PRICES[category] || 1500;

  const handleSearch = () => {
    if (!pickup || !destination) return;
    setStep('map');
  };

  const handleDriverSelect = (driver) => {
    setSelectedDriver(driver);
    setShowNegotiation(true);
  };

  const handleConfirm = async ({ price, driver }) => {
    setShowNegotiation(false);
    setConfirmedRide({ price, driver, pickup, destination, category });
    setStep('confirmed');

    if (user) {
      await base44.entities.TaxiRequest.create({
        pickup_address: pickup,
        dropoff_address: destination,
        vehicle_type: category === 'eco' ? 'moto' : category === 'premium' ? 'camionnette' : 'voiture',
        payment_method: 'a_la_livraison',
        estimated_price: price,
        client_name: user.full_name,
        contact_phone: '',
        driver_name: driver?.name,
        driver_phone: '',
        status: 'acceptée',
        notes: `Catégorie: ${category}`
      });
    }
  };

  if (step === 'confirmed' && confirmedRide) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
          <Car className="w-10 h-10 text-green-400" />
        </div>
        <h1 className="text-white text-2xl font-black mb-1">Course confirmée !</h1>
        <p className="text-slate-400 text-sm mb-6">{confirmedRide.driver?.name} arrive dans {confirmedRide.driver?.eta || '3 min'}</p>
        <div className="bg-slate-800 rounded-2xl p-5 w-full max-w-sm text-left space-y-3 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Départ</span>
            <span className="text-white font-medium">{confirmedRide.pickup}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Destination</span>
            <span className="text-white font-medium">{confirmedRide.destination}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Chauffeur</span>
            <span className="text-white font-medium">{confirmedRide.driver?.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Prix accordé</span>
            <span className="text-yellow-400 font-black text-lg">{confirmedRide.price?.toLocaleString()} FCFA</span>
          </div>
        </div>
        <button
          onClick={() => {setStep('home');setPickup('');setDestination('');setConfirmedRide(null);}}
          className="w-full max-w-sm bg-yellow-400 hover:bg-yellow-300 text-black font-black py-4 rounded-2xl">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  if (step === 'map') {
    return (
      <div className="relative min-h-screen bg-slate-950">
        <div className="absolute inset-0">
          <LiveDriversMap category={category} pickup={mapCenter} onDriverSelect={handleDriverSelect} />
        </div>
        <div className="absolute top-0 left-0 right-0 z-20 p-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setStep('home')}
              className="w-10 h-10 bg-slate-900/90 backdrop-blur rounded-full flex items-center justify-center text-white">
              ←
            </button>
            <div className="flex-1 bg-slate-900/90 backdrop-blur rounded-2xl px-4 py-2.5">
              <p className="text-xs text-slate-400">Destination</p>
              <p className="text-white text-sm font-semibold truncate">{destination}</p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <div className="bg-slate-900/95 backdrop-blur-xl rounded-t-3xl border-t border-white/10 p-5 space-y-4">
            <div className="flex items-center gap-3 bg-white/5 rounded-2xl px-4 py-3">
              <div className="flex flex-col items-center gap-0.5">
                <div className="w-2 h-2 rounded-full bg-yellow-400" />
                <div className="w-0.5 h-5 bg-slate-600" />
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-xs text-slate-400 truncate">{pickup}</p>
                <p className="text-xs text-white font-medium truncate">{destination}</p>
              </div>
              <div className="text-right">
                <p className="text-yellow-400 font-black text-lg">{catPrice.toLocaleString()} F</p>
                <p className="text-xs text-slate-400">~15 min</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Chauffeurs disponibles</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex items-center gap-3 bg-white/5 rounded-2xl px-4 py-3">
                  <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-xl shrink-0">🚗</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold">Chauffeur {i}</p>
                    <p className="text-slate-400 text-xs">⭐ 4.{8 - i} · AB {1000 + i * 100} · {i + 2} min</p>
                  </div>
                  <button
                    onClick={() => handleDriverSelect({ id: i, name: `Chauffeur ${i}`, rating: `4.${8 - i}`, plate: `AB ${1000 + i * 100}`, eta: `${i + 2} min` })}
                    className="bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black px-3 py-2 rounded-xl shrink-0">
                    Négocier
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        {showNegotiation && (
          <NegotiationPanel
            driver={selectedDriver}
            suggestedPrice={catPrice}
            category={category}
            onConfirm={handleConfirm}
            onClose={() => setShowNegotiation(false)} />
        )}
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-2">
        <Car className="w-8 h-8 text-orange-500" /> Transport
      </h1>

      <div className="bg-white rounded-2xl border border-slate-200 p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Point de départ</label>
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
              <Navigation className="w-5 h-5 text-slate-400" />
              <input
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Votre position"
                className="flex-1 bg-transparent outline-none text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Destination</label>
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
              <MapPin className="w-5 h-5 text-slate-400" />
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Où allez-vous ?"
                className="flex-1 bg-transparent outline-none text-slate-800"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>
        </div>

        <div className="mt-6">
          <label className="text-sm font-bold text-slate-700 mb-2 block">Type de véhicule</label>
          <VehicleCategoryPicker selected={category} onSelect={setCategory} basePrice={catPrice} />
        </div>

        <button
          onClick={handleSearch}
          disabled={!pickup || !destination}
          className="w-full mt-6 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-black font-black py-4 rounded-2xl flex items-center justify-center gap-2">
          <Car className="w-5 h-5" />
          Chercher un chauffeur
        </button>
      </div>
    </div>
  );
}