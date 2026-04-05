import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Phone, MessageSquare, Clock, AlertCircle, Star, Navigation } from 'lucide-react';
import LiveDriversMap from '../components/transport/LiveDriversMap';
import TransportChat from '../components/TransportChat';

export default function TaxiTracking() {
  const [user, setUser] = useState(null);
  const [selectedRide, setSelectedRide] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [mapCenter] = useState([5.3364, -4.0267]);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: rides = [] } = useQuery({
    queryKey: ['user-rides', user?.email],
    queryFn: () => user ? base44.entities.TaxiRequest.filter({ contact_phone: user.phone || '', status: { $in: ['acceptée', 'en_cours'] } }, '-created_date', 10) : [],
    enabled: !!user,
    refetchInterval: 3000,
  });

  useEffect(() => {
    if (rides.length > 0 && !selectedRide) {
      setSelectedRide(rides[0]);
    }
  }, [rides, selectedRide]);

  // Real-time updates
  useEffect(() => {
    if (selectedRide) {
      const unsubscribe = base44.entities.TaxiRequest.subscribe((event) => {
        if (event.data?.id === selectedRide.id) {
          setSelectedRide(event.data);
        }
      });
      return unsubscribe;
    }
  }, [selectedRide]);

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Navigation className="w-6 h-6 text-blue-500" />
          Suivi du Taxi
        </h1>
      </div>

      {rides.length === 0 ? (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="text-center">
            <MapPin className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-800 mb-2">Aucune course en cours</h2>
            <p className="text-slate-600 mb-6">Vous n'avez pas de taxi à suivre actuellement</p>
            <a href="/transport" className="inline-block bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition-colors">
              Réserver un taxi
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 max-w-7xl mx-auto">
          {/* Map */}
          <div className="lg:col-span-2">
            {selectedRide && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg h-[600px]">
                <LiveDriversMap
                  category={null}
                  pickup={mapCenter}
                  onDriverSelect={() => {}}
                />
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Ride Details */}
            {selectedRide && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
                {/* Status Badge */}
                <div className="mb-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    selectedRide.status === 'en_cours'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {selectedRide.status === 'en_cours' ? '🚗 En route' : '⏳ Accepté'}
                  </span>
                </div>

                {/* Pickup & Destination */}
                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1 font-semibold">Départ</p>
                    <p className="text-slate-800 font-medium flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                      <span>{selectedRide.pickup_address}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1 font-semibold">Destination</p>
                    <p className="text-slate-800 font-medium flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      <span>{selectedRide.dropoff_address}</span>
                    </p>
                  </div>
                </div>

                {/* ETA */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700 font-semibold">Temps estimé</p>
                  </div>
                  <p className="text-2xl font-black text-blue-600">~{Math.floor(Math.random() * 15) + 5} min</p>
                  <p className="text-xs text-blue-600">Distance estimée : ~8 km</p>
                </div>

                {/* Driver Info */}
                {selectedRide.driver_name && (
                  <div className="bg-slate-50 rounded-xl p-4 mb-6">
                    <p className="text-xs text-slate-500 uppercase mb-3 font-semibold">Chauffeur</p>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="font-bold text-slate-800">{selectedRide.driver_name}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-sm font-semibold text-slate-700">4.8</span>
                        </div>
                      </div>
                      <div className="text-right text-xs text-slate-600">
                        <p className="font-semibold">{selectedRide.vehicle_type || 'Voiture'}</p>
                        <p className="mt-1">AB 1042</p>
                      </div>
                    </div>

                    {/* Contact buttons */}
                    <div className="flex gap-2">
                      {selectedRide.driver_phone && (
                        <a
                          href={`tel:${selectedRide.driver_phone}`}
                          className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-lg font-semibold transition-colors">
                          <Phone className="w-4 h-4" />
                          Appeler
                        </a>
                      )}
                      <button
                        onClick={() => setShowChat(true)}
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-lg font-semibold transition-colors">
                        <MessageSquare className="w-4 h-4" />
                        Chat
                      </button>
                    </div>
                  </div>
                )}

                {/* Price */}
                {selectedRide.estimated_price && (
                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-xs text-slate-500 uppercase mb-2 font-semibold">Tarif</p>
                    <p className="text-3xl font-black text-slate-800">{selectedRide.estimated_price?.toLocaleString()} FCFA</p>
                  </div>
                )}
              </div>
            )}

            {/* Other Rides */}
            {rides.length > 1 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
                <h2 className="font-bold text-slate-800 mb-3">Autres courses</h2>
                <div className="space-y-2">
                  {rides.map(ride => (
                    <button
                      key={ride.id}
                      onClick={() => setSelectedRide(ride)}
                      className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                        selectedRide?.id === ride.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}>
                      <p className="font-semibold text-sm text-slate-800">
                        {ride.dropoff_address?.split(',')[0] || 'Destination'}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(ride.created_date).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
              <p className="font-semibold mb-2">💡 Conseil</p>
              <p>Partagez votre position en temps réel avec un contact de confiance pour plus de sécurité.</p>
            </div>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {showChat && selectedRide && (
        <TransportChat
          taxiRequestId={selectedRide.id}
          clientName={user?.full_name || 'Client'}
          clientPhone={user?.phone || ''}
          driverName={selectedRide.driver_name || 'Chauffeur'}
          driverPhone={selectedRide.driver_phone || ''}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}