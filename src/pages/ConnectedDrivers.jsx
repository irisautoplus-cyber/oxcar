import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Phone, Star, Bike, Car, Radio, Clock, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const VEHICLE_ICONS = {
  moto: Bike,
  voiture: Car,
  tricycle: Radio,
  camionnette: Radio,
};

const VEHICLE_LABELS = {
  moto: '🏍️ Moto',
  voiture: '🚗 Voiture',
  tricycle: '🛵 Tricycle',
  camionnette: '🚐 Camionnette',
};

export default function ConnectedDrivers() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (err) {
        console.error('Auth error:', err);
      }
      setLoading(false);
    };
    getUser();
  }, []);

  // Récupère tous les conducteurs
  const { data: drivers = [], isLoading } = useQuery({
    queryKey: ['connected-drivers'],
    queryFn: () => base44.asServiceRole.entities.Driver.filter({ is_online: true }, '-last_online', 100),
  });

  // Récupère les véhicules de chaque conducteur
  const { data: allVehicles = [] } = useQuery({
    queryKey: ['driver-vehicles', drivers.map(d => d.id).join(',')],
    queryFn: async () => {
      if (drivers.length === 0) return [];
      const vehicles = await base44.asServiceRole.entities.DriverVehicle.list('-created_date', 100);
      return vehicles;
    },
    enabled: drivers.length > 0,
  });

  const getVehiclesForDriver = (driverEmail) => {
    return allVehicles.filter(v => v.driver_email === driverEmail && v.is_active);
  };

  const onlineCount = drivers.filter(d => d.status === 'available').length;

  if (loading) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="p-6 lg:p-8 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-xl font-bold text-red-800 mb-1">Accès refusé</h1>
            <p className="text-red-700">Cette page est réservée aux administrateurs.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Transporteurs Connectés 🚗</h1>
        <p className="text-slate-300">
          {onlineCount} transporteur{onlineCount > 1 ? 's' : ''} disponible{onlineCount > 1 ? 's' : ''} en ce moment
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-600">{drivers.length}</p>
              <p className="text-sm text-slate-600 mt-1">En ligne</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{onlineCount}</p>
              <p className="text-sm text-slate-600 mt-1">Disponibles</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{drivers.filter(d => d.status === 'busy').length}</p>
              <p className="text-sm text-slate-600 mt-1">En course</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-slate-600">{allVehicles.length}</p>
              <p className="text-sm text-slate-600 mt-1">Véhicules</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Drivers List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-12 text-slate-500">
            <div className="w-8 h-8 border-4 border-slate-300 border-t-orange-500 rounded-full animate-spin mx-auto mb-3"></div>
            Chargement des transporteurs...
          </div>
        ) : drivers.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12 text-slate-500">
              <p className="font-medium mb-1">Aucun transporteur en ligne</p>
              <p className="text-sm">Les transporteurs connectés apparaîtront ici</p>
            </CardContent>
          </Card>
        ) : (
          drivers.map((driver) => {
            const vehicles = getVehiclesForDriver(driver.user_email);
            const statusColor = {
              available: 'bg-green-100 text-green-700',
              busy: 'bg-orange-100 text-orange-700',
              offline: 'bg-slate-100 text-slate-700',
            };

            return (
              <Card key={driver.id} className="hover:shadow-lg transition-shadow overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {driver.full_name}
                        <Badge className={statusColor[driver.status]}>
                          {driver.status === 'available' ? '🟢 Disponible' : driver.status === 'busy' ? '🟠 En course' : '⚪ Hors ligne'}
                        </Badge>
                      </CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <Phone className="w-4 h-4" />
                          {driver.phone}
                        </span>
                        {driver.current_location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {driver.current_location}
                          </span>
                        )}
                      </div>
                    </div>
                    {driver.rating && (
                      <div className="text-right">
                        <div className="flex items-center gap-1 justify-end mb-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-bold text-slate-800">{driver.rating.toFixed(1)}</span>
                        </div>
                        <p className="text-xs text-slate-500">{driver.trips_completed} trajets</p>
                      </div>
                    )}
                  </div>
                </CardHeader>

                {/* Vehicles */}
                {vehicles.length > 0 && (
                  <CardContent>
                    <p className="text-xs font-semibold text-slate-600 uppercase mb-3">Véhicules ({vehicles.length})</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {vehicles.map((vehicle) => (
                        <div
                          key={vehicle.id}
                          className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-bold text-slate-800">{VEHICLE_LABELS[vehicle.vehicle_type]}</p>
                              <p className="text-sm text-slate-600">
                                {vehicle.brand && vehicle.model ? `${vehicle.brand} ${vehicle.model}` : vehicle.brand || vehicle.model || 'Modèle non spécifié'}
                              </p>
                            </div>
                            <span className="text-2xl">{vehicle.vehicle_type === 'moto' ? '🏍️' : vehicle.vehicle_type === 'voiture' ? '🚗' : vehicle.vehicle_type === 'tricycle' ? '🛵' : '🚐'}</span>
                          </div>
                          <div className="space-y-1 text-xs">
                            <p className="text-slate-700">
                              <span className="font-semibold">Immatriculation:</span> {vehicle.registration_number}
                            </p>
                            {vehicle.brand && (
                              <p className="text-slate-700">
                                <span className="font-semibold">Marque:</span> {vehicle.brand}
                              </p>
                            )}
                            {vehicle.color && (
                              <p className="text-slate-700">
                                <span className="font-semibold">Couleur:</span> {vehicle.color}
                              </p>
                            )}
                            {vehicle.capacity && (
                              <p className="text-slate-700">
                                <span className="font-semibold">Capacité:</span> {vehicle.capacity} passager{vehicle.capacity > 1 ? 's' : ''}
                              </p>
                            )}
                            {vehicle.fuel_type && (
                              <p className="text-slate-700">
                                <span className="font-semibold">Carburant:</span> {vehicle.fuel_type}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}

                {/* Last Online */}
                {driver.last_online && (
                  <div className="px-6 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    Dernière connexion: {new Date(driver.last_online).toLocaleString('fr-FR')}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}