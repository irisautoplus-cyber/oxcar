import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Icon } from 'leaflet';
import { Car, Bike, MapPin, Clock, Phone } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const vehicleIcons = {
  moto: <Bike className="w-5 h-5 text-orange-500" />,
  voiture: <Car className="w-5 h-5 text-blue-500" />,
  tricycle: <Car className="w-5 h-5 text-green-500" />,
  camionnette: <Car className="w-5 h-5 text-purple-500" />,
};

const vehicleColors = {
  moto: '#f97316',
  voiture: '#3b82f6',
  tricycle: '#22c55e',
  camionnette: '#a855f7',
};

const STATUS_LABELS = {
  en_attente: '⏳ En attente',
  acceptée: '✅ Acceptée',
  en_cours: '🚗 En cours',
  terminée: '✓ Terminée',
  annulée: '❌ Annulée',
};

export default function TransportMap({ requests = [] }) {
  const [driverPositions, setDriverPositions] = useState({});
  
  // Centre par défaut : Abidjan
  const defaultCenter = [5.3364, -4.0265];

  // Simuler les coordonnées (à améliorer avec géolocalisation réelle)
  const getCoordinates = (location, index) => {
    if (!location) return defaultCenter;
    
    const variations = [0.05, -0.05, 0.03, -0.03];
    const lat = defaultCenter[0] + (variations[index % variations.length] || 0);
    const lon = defaultCenter[1] + (variations[(index + 1) % variations.length] || 0);
    return [lat, lon];
  };

  // Simuler le mouvement du chauffeur en temps réel
  useEffect(() => {
    const interval = setInterval(() => {
      setDriverPositions(prev => {
        const updated = { ...prev };
        connectedDrivers.forEach(req => {
          if (!updated[req.id]) {
            updated[req.id] = getCoordinates(req.pickup_address, connectedDrivers.indexOf(req));
          } else {
            // Mouvement léger vers la destination
            const pickupCoords = getCoordinates(req.pickup_address, connectedDrivers.indexOf(req));
            const dropoffCoords = getCoordinates(req.dropoff_address, connectedDrivers.indexOf(req) + 10);
            
            const currentLat = updated[req.id][0];
            const currentLon = updated[req.id][1];
            
            const moveFactor = 0.0002;
            updated[req.id] = [
              currentLat + (dropoffCoords[0] - currentLat) * moveFactor,
              currentLon + (dropoffCoords[1] - currentLon) * moveFactor
            ];
          }
        });
        return updated;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [requests]);

  // Affiche les transporteurs connectés (ceux avec une course acceptée/en cours)
  const connectedDrivers = requests.filter(r => 
    ['acceptée', 'en_cours'].includes(r.status) && r.driver_name && r.driver_phone
  );

  const createCustomIcon = (vehicleType) => {
    const color = vehicleColors[vehicleType] || '#f97316';
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}">
          <circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/>
          <text x="50%" y="50%" text-anchor="middle" dy="0.3em" font-size="14" fill="white" font-weight="bold">
            ${vehicleType[0].toUpperCase()}
          </text>
        </svg>`
      )}`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });
  };

  return (
    <div className="rounded-xl overflow-hidden shadow-lg border border-slate-200 h-48 mb-6">
      {connectedDrivers.length > 0 ? (
        <MapContainer center={defaultCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
          
          {connectedDrivers.map((request, idx) => {
            const currentPosition = driverPositions[request.id] || getCoordinates(request.pickup_address, idx);
            const pickupCoords = getCoordinates(request.pickup_address, idx);
            const dropoffCoords = getCoordinates(request.dropoff_address, idx + 10);
            
            // Calculer la progression du trajet
            const totalDistance = Math.sqrt(
              Math.pow(dropoffCoords[0] - pickupCoords[0], 2) + 
              Math.pow(dropoffCoords[1] - pickupCoords[1], 2)
            );
            const currentDistance = Math.sqrt(
              Math.pow(currentPosition[0] - pickupCoords[0], 2) + 
              Math.pow(currentPosition[1] - pickupCoords[1], 2)
            );
            const progressPercent = Math.min(100, (currentDistance / totalDistance) * 100);

            return (
              <div key={request.id}>
                {/* Ligne d'itinéraire */}
                <Polyline
                  positions={[pickupCoords, dropoffCoords]}
                  color="#3b82f6"
                  weight={2}
                  opacity={0.5}
                  dashArray="5, 5"
                />

                {/* Marqueur position départ */}
                <Marker 
                  position={pickupCoords}
                  icon={new Icon({
                    iconUrl: `data:image/svg+xml;base64,${btoa(
                      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
                        <circle cx="12" cy="12" r="9"/>
                        <circle cx="12" cy="12" r="3" fill="#10b981"/>
                      </svg>`
                    )}`,
                    iconSize: [24, 24],
                    iconAnchor: [12, 12],
                  })}
                >
                  <Popup className="text-xs">Départ 📍</Popup>
                </Marker>

                {/* Marqueur position destination */}
                <Marker 
                  position={dropoffCoords}
                  icon={new Icon({
                    iconUrl: `data:image/svg+xml;base64,${btoa(
                      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2">
                        <circle cx="12" cy="12" r="9"/>
                        <circle cx="12" cy="12" r="3" fill="#ef4444"/>
                      </svg>`
                    )}`,
                    iconSize: [24, 24],
                    iconAnchor: [12, 12],
                  })}
                >
                  <Popup className="text-xs">Destination 🎯</Popup>
                </Marker>

                {/* Marqueur chauffeur animé */}
                <Marker 
                  position={currentPosition}
                  icon={createCustomIcon(request.vehicle_type)}
                >
                  <Popup className="w-64">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 font-bold text-slate-800">
                        <span className="text-lg">{vehicleIcons[request.vehicle_type]}</span>
                        {request.driver_name}
                      </div>
                      
                      <div className="bg-green-50 border border-green-200 p-2 rounded flex items-center gap-2">
                        <span className="text-lg">✅</span>
                        <div className="text-xs flex-1">
                          <p className="font-semibold text-green-700">En route</p>
                          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                            <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                          </div>
                          <p className="text-green-600 mt-1">{Math.round(progressPercent)}% complété</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-2 bg-slate-50 p-2 rounded">
                        <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <p className="font-semibold text-slate-700">{request.pickup_address}</p>
                          <p className="text-slate-500">→ {request.dropoff_address}</p>
                        </div>
                      </div>

                      {request.driver_phone && (
                        <a 
                          href={`tel:${request.driver_phone}`}
                          className="flex items-center gap-1 text-xs text-blue-600 hover:underline font-medium"
                        >
                          <Phone className="w-3 h-3" />
                          {request.driver_phone}
                        </a>
                      )}

                      <div className={`px-2 py-1 rounded text-xs font-medium text-center ${
                        request.status === 'en_cours' 
                          ? 'bg-orange-100 text-orange-700' 
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {STATUS_LABELS[request.status]}
                      </div>

                      {request.estimated_price && (
                        <p className="text-sm font-bold text-orange-600">
                          💰 {request.estimated_price.toLocaleString('fr-FR')} FCFA
                        </p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              </div>
            );
          })}
        </MapContainer>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
          <div className="text-center">
            <MapPin className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 font-medium">Aucun transporteur connecté</p>
            <p className="text-sm text-slate-400 mt-1">Les transporteurs avec des courses actives apparaîtront ici</p>
          </div>
        </div>
      )}
    </div>
  );
}