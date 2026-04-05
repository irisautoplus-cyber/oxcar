import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const makeDriverIcon = () => L.divIcon({
  className: '',
  html: `<div style="
    width:40px;height:40px;border-radius:50%;
    background:#3b82f6;border:3px solid white;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 2px 8px rgba(0,0,0,0.3);
    font-size:20px;
  ">🚚</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const makePickupIcon = () => L.divIcon({
  className: '',
  html: `<div style="
    width:24px;height:24px;border-radius:50%;
    background:#10b981;border:3px solid white;
    box-shadow:0 2px 6px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const makeDropoffIcon = () => L.divIcon({
  className: '',
  html: `<div style="
    width:24px;height:24px;border-radius:50%;
    background:#ef4444;border:3px solid white;
    box-shadow:0 2px 6px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function MapRecenter({ center, zoom = 14 }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, map, zoom]);
  return null;
}

export default function DeliveryMap({ delivery }) {
  // Simulated coordinates (Abidjan area)
  const pickupCoords = [5.3364, -4.0267];
  const dropoffCoords = [5.3451, -4.0089];
  
  // Simulated driver position (between pickup and dropoff based on status)
  const getDriverCoords = () => {
    if (delivery.status === 'en_attente') {
      return pickupCoords;
    } else if (delivery.status === 'en_cours') {
      // Progress along the route (animated)
      const progress = (Date.now() % 30000) / 30000; // Cycle every 30 seconds
      return [
        pickupCoords[0] + (dropoffCoords[0] - pickupCoords[0]) * progress,
        pickupCoords[1] + (dropoffCoords[1] - pickupCoords[1]) * progress,
      ];
    } else {
      return dropoffCoords;
    }
  };

  const driverCoords = getDriverCoords();
  const mapCenter = delivery.status === 'en_cours' ? driverCoords : pickupCoords;

  return (
    <MapContainer
      center={mapCenter}
      zoom={14}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
      attributionControl={false}>
      
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/positron/{z}/{x}/{y}{r}.png"
        attribution='&copy; OpenStreetMap contributors'
      />

      <MapRecenter center={mapCenter} zoom={14} />

      {/* Route line */}
      <Polyline
        positions={[pickupCoords, dropoffCoords]}
        color={delivery.status === 'terminée' ? '#10b981' : '#3b82f6'}
        weight={3}
        opacity={0.7}
      />

      {/* Pickup marker */}
      <Marker position={pickupCoords} icon={makePickupIcon()}>
        <Popup>
          <div className="text-xs">
            <p className="font-bold">📍 Départ</p>
            <p className="text-slate-600">{delivery.pickup_address}</p>
          </div>
        </Popup>
      </Marker>

      {/* Dropoff marker */}
      <Marker position={dropoffCoords} icon={makeDropoffIcon()}>
        <Popup>
          <div className="text-xs">
            <p className="font-bold">📍 Destination</p>
            <p className="text-slate-600">{delivery.dropoff_address}</p>
          </div>
        </Popup>
      </Marker>

      {/* Driver marker */}
      {(delivery.status === 'en_cours' || delivery.status === 'arrivée') && (
        <Marker position={driverCoords} icon={makeDriverIcon()}>
          <Popup>
            <div className="text-xs">
              <p className="font-bold">🚚 {delivery.driver_name || 'Livreur'}</p>
              <p className="text-slate-600">{delivery.status === 'en_cours' ? 'En route' : 'Arrivé'}</p>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}