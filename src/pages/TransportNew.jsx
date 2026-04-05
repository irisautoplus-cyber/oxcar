import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { MapPin, Navigation, Search, Clock, ChevronDown, Zap, Car, Settings, ArrowLeft, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import LiveDriversMap from '../components/transport/LiveDriversMap';
import VehicleCategoryPicker from '../components/transport/VehicleCategoryPicker';
import NegotiationPanel from '../components/transport/NegotiationPanel';
import TransportChat from '../components/TransportChat';

const BASE_PRICES = { eco: 800, confort: 1500, premium: 3000 };

const NEARBY_DRIVERS = [
  { id: 1, name: 'Kofi Asante', rating: '4.9', plate: 'AB 1042', eta: '2 min' },
  { id: 2, name: 'Amara Diallo', rating: '4.7', plate: 'CI 3381', eta: '4 min' },
  { id: 3, name: 'Brice Kouassi', rating: '4.8', plate: 'AB 7720', eta: '5 min' },
  { id: 4, name: 'Moussa Sanogo', rating: '4.6', plate: 'CI 1195', eta: '7 min' },
];

const RECENT_PLACES = [
{ label: 'Plateau, Abidjan', icon: '🏢', type: 'work' },
{ label: 'Cocody, Abidjan', icon: '🏠', type: 'home' },
{ label: 'Aéroport Félix Houphouët', icon: '✈️', type: 'airport' },
{ label: 'Marcory, Abidjan', icon: '📍', type: 'place' }];


export default function TransportNew() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('home'); // home | search | map | negotiate | confirmed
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

    // Save to DB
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

  // ---- CONFIRMED VIEW ----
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
      </div>);

  }

  // ---- MAP + NEGOTIATE VIEW ----
  if (step === 'map') {
    return (
      <div className="relative min-h-screen bg-slate-950">
        {/* Full screen map */}
        <div className="absolute inset-0">
          <LiveDriversMap
            category={category}
            pickup={mapCenter}
            onDriverSelect={handleDriverSelect} />
          
        </div>

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 z-20 p-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setStep('home')}
              className="w-10 h-10 bg-slate-900/90 backdrop-blur rounded-full flex items-center justify-center text-white">
              
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 bg-slate-900/90 backdrop-blur rounded-2xl px-4 py-2.5">
              <p className="text-xs text-slate-400">Destination</p>
              <p className="text-white text-sm font-semibold truncate">{destination}</p>
            </div>
          </div>
        </div>

        {/* Bottom panel */}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <div className="bg-slate-900/95 backdrop-blur-xl rounded-t-3xl border-t border-white/10 p-5 space-y-4">
            {/* Route summary */}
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

            {/* Driver list */}
            <p className="text-xs text-slate-400 uppercase tracking-wider">Chauffeurs disponibles</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {NEARBY_DRIVERS.map(driver => (
                <div key={driver.id} className="flex items-center gap-3 bg-white/5 rounded-2xl px-4 py-3">
                  <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-xl shrink-0">🚗</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold">{driver.name}</p>
                    <p className="text-slate-400 text-xs">⭐ {driver.rating} · {driver.plate} · {driver.eta}</p>
                  </div>
                  <button
                    onClick={() => handleDriverSelect(driver)}
                    className="bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black px-3 py-2 rounded-xl shrink-0">
                    Négocier
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Negotiation modal */}
        {showNegotiation &&
        <NegotiationPanel
          driver={selectedDriver}
          suggestedPrice={catPrice}
          category={category}
          onConfirm={handleConfirm}
          onClose={() => setShowNegotiation(false)} />

        }
      </div>);

  }

  // ---- HOME VIEW ----
  return (
    <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
      {/* Top - Map */}
      <div className="h-2/5 relative">
        <LiveDriversMap category={null} pickup={mapCenter} />
        
        {/* Negotiation modal above map */}
        {showNegotiation &&
        <NegotiationPanel
          driver={selectedDriver}
          suggestedPrice={catPrice}
          category={category}
          onConfirm={handleConfirm}
          onClose={() => setShowNegotiation(false)} />
        }

        {/* Chat modal */}
        {showChat && selectedDriver &&
        <TransportChat
          taxiRequestId={selectedDriver.id}
          clientName={user?.full_name || 'Client'}
          clientPhone={user?.phone || ''}
          driverName={selectedDriver.name}
          driverPhone={selectedDriver.phone || ''}
          onClose={() => setShowChat(false)} />
        }
      </div>

      {/* Bottom - Dialog panel */}
      <div className="w-full h-3/5 bg-slate-900/95 backdrop-blur-xl border-t border-white/10 flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-6 pb-2 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
              <Zap className="w-4 h-4 text-black" />
            </div>
            <span className="text-white font-black text-lg tracking-tight">OXCAR</span>
          </div>
          <Link to="/transport" className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-full transition-colors">
            <Settings className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          
          {/* Title */}
          <div>
            <h1 className="text-white text-2xl font-black leading-tight">Où allons-nous ?</h1>
            <p className="text-slate-400 text-xs mt-1">Proposez votre prix · Choisissez le meilleur</p>
          </div>

          {/* Pickup */}
          <div className="bg-white/10 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-yellow-400 shrink-0" />
            <input
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              placeholder="Votre position"
              className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-slate-500" />
            <Navigation className="w-4 h-4 text-slate-500" />
          </div>

          {/* Destination */}
          <div className="bg-white/10 rounded-2xl px-4 py-3 flex items-center gap-3 border border-white/10">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Destination"
              className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-slate-400"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
            {destination &&
              <button onClick={handleSearch} className="bg-yellow-400 text-black rounded-lg px-2.5 py-1 text-xs font-bold">Go</button>
            }
          </div>

          {/* Category picker */}
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Catégorie</p>
            <VehicleCategoryPicker selected={category} onSelect={setCategory} basePrice={catPrice} />
          </div>

          {/* Recent places */}
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Récentes</p>
            <div className="space-y-2">
              {RECENT_PLACES.map((place) =>
                <button
                  key={place.label}
                  onClick={() => setDestination(place.label)}
                  className="w-full flex items-center gap-3 bg-white/8 hover:bg-white/15 rounded-xl px-3 py-2.5 transition-colors text-left text-sm">
                  <span className="text-lg">{place.icon}</span>
                  <span className="text-slate-300 flex-1">{place.label}</span>
                  <Clock className="w-3.5 h-3.5 text-slate-600" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Chat with driver */}
        {selectedDriver && confirmedRide && (
          <div className="bg-white/10 rounded-2xl p-4">
            <p className="text-xs text-slate-400 mb-2">Chauffeur sélectionné</p>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-white font-semibold">{selectedDriver.name}</p>
                <p className="text-slate-400 text-xs">⭐ {selectedDriver.rating} · {selectedDriver.plate}</p>
              </div>
            </div>
            <button
              onClick={() => setShowChat(true)}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors">
              <MessageSquare className="w-4 h-4" />
              Discuter avec le chauffeur
            </button>
          </div>
        )}

        {/* CTA Button */}
        <div className="px-5 pb-5 pt-3 border-t border-white/10">
          <button
            onClick={handleSearch}
            disabled={!pickup || !destination}
            className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 text-black font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
            <Search className="w-4 h-4" />
            Trouver un chauffeur
          </button>
        </div>
      </div>
    </div>
  );
}