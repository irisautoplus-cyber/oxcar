import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Package, MapPin, Phone, Clock, CheckCircle2, Truck } from 'lucide-react';
import DeliveryMap from '../components/delivery/DeliveryMap';
import DeliveryTimeline from '../components/delivery/DeliveryTimeline';
import DeliveryNotification from '../components/delivery/DeliveryNotification';

export default function DeliveryTracking() {
  const [user, setUser] = useState(null);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: deliveries = [] } = useQuery({
    queryKey: ['deliveries', user?.email],
    queryFn: () => user ? base44.entities.TaxiRequest.filter({ contact_phone: user.phone || '', status: { $in: ['en_attente', 'en_cours', 'terminée'] } }, '-created_date', 10) : [],
    enabled: !!user,
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  useEffect(() => {
    if (deliveries.length > 0 && !selectedDelivery) {
      setSelectedDelivery(deliveries[0]);
    }
  }, [deliveries, selectedDelivery]);

  // Simulate status changes for demo
  useEffect(() => {
    if (selectedDelivery) {
      const unsubscribe = base44.entities.TaxiRequest.subscribe((event) => {
        if (event.data?.id === selectedDelivery.id && event.type === 'update') {
          setSelectedDelivery(event.data);
          
          // Trigger notification on status change
          if (event.data.status === 'en_cours') {
            setNotification({ type: 'in_progress', message: 'Votre colis est en route !' });
          } else if (event.data.status === 'arrivée') {
            setNotification({ type: 'arrived', message: 'Le livreur est arrivé à votre destination' });
          } else if (event.data.status === 'terminée') {
            setNotification({ type: 'delivered', message: 'Colis livré avec succès !' });
          }
          
          setTimeout(() => setNotification(null), 5000);
        }
      });
      return unsubscribe;
    }
  }, [selectedDelivery]);

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Truck className="w-6 h-6 text-blue-500" />
          Suivi de Colis
        </h1>
        <p className="text-sm text-slate-500 mt-1">Suivez vos livraisons en temps réel</p>
      </div>

      {/* Notification */}
      {notification && <DeliveryNotification notification={notification} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 max-w-7xl mx-auto">
        {/* Map Section */}
        <div className="lg:col-span-2">
          {selectedDelivery ? (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg h-[600px]">
              <DeliveryMap delivery={selectedDelivery} />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center h-[600px] flex items-center justify-center">
              <div>
                <Package className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-600">Aucune livraison en cours</p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Delivery Details */}
          {selectedDelivery && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <h2 className="font-bold text-slate-800 mb-4">Détails de la livraison</h2>
              
              {/* Status Badge */}
              <div className="mb-4">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                  selectedDelivery.status === 'en_cours' ? 'bg-blue-100 text-blue-700' :
                  selectedDelivery.status === 'arrivée' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {selectedDelivery.status === 'en_cours' ? '📍 En cours' :
                   selectedDelivery.status === 'arrivée' ? '🚪 Arrivé' :
                   '✓ Livré'}
                </span>
              </div>

              {/* Pickup & Destination */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-500 uppercase mb-1">Départ</p>
                  <p className="font-medium text-slate-800 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                    <span>{selectedDelivery.pickup_address}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase mb-1">Destination</p>
                  <p className="font-medium text-slate-800 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>{selectedDelivery.dropoff_address}</span>
                  </p>
                </div>
              </div>

              {/* Driver Info */}
              {selectedDelivery.driver_name && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <p className="text-xs text-slate-500 uppercase mb-2">Chauffeur</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">{selectedDelivery.driver_name}</p>
                      <p className="text-sm text-slate-500">{selectedDelivery.vehicle_type || 'Véhicule'}</p>
                    </div>
                    {selectedDelivery.driver_phone && (
                      <a
                        href={`tel:${selectedDelivery.driver_phone}`}
                        className="w-10 h-10 bg-green-100 hover:bg-green-200 rounded-full flex items-center justify-center transition-colors">
                        <Phone className="w-5 h-5 text-green-600" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Price */}
              {selectedDelivery.estimated_price && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <p className="text-xs text-slate-500 uppercase mb-1">Tarif</p>
                  <p className="text-2xl font-black text-slate-800">{selectedDelivery.estimated_price?.toLocaleString()} FCFA</p>
                </div>
              )}
            </div>
          )}

          {/* Timeline */}
          {selectedDelivery && (
            <DeliveryTimeline delivery={selectedDelivery} />
          )}

          {/* Delivery List */}
          {deliveries.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <h2 className="font-bold text-slate-800 mb-3">Autres livraisons</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {deliveries.map(delivery => (
                  <button
                    key={delivery.id}
                    onClick={() => setSelectedDelivery(delivery)}
                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                      selectedDelivery?.id === delivery.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}>
                    <p className="font-semibold text-sm text-slate-800 truncate">{delivery.dropoff_address}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(delivery.created_date).toLocaleDateString('fr-FR')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}