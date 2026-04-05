import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const makeCarIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="
    width:36px;height:36px;border-radius:50%;
    background:${color};border:3px solid white;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 2px 8px rgba(0,0,0,0.4);
    font-size:16px;
  ">🚗</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const makePickupIcon = () => L.divIcon({
  className: '',
  html: `<div style="
    width:20px;height:20px;border-radius:50%;
    background:#facc15;border:3px solid #1e293b;
    box-shadow:0 2px 6px rgba(0,0,0,0.5);
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const CATEGORY_COLORS = {
  eco: '#22c55e',
  confort: '#3b82f6',
  premium: '#eab308',
};

// Simulated drivers around Abidjan
function generateDrivers(category) {
  const base = { lat: 5.3364, lng: -4.0267 };
  return Array.from({ length: category === 'eco' ? 6 : category === 'confort' ? 4 : 2 }, (_, i) => ({
    id: `driver-${category}-${i}`,
    category,
    lat: base.lat + (Math.random() - 0.5) * 0.04,
    lng: base.lng + (Math.random() - 0.5) * 0.04,
    name: ['Kofi', 'Amara', 'Brice', 'Moussa', 'Soro', 'Adja'][i % 6],
    rating: (4.3 + Math.random() * 0.7).toFixed(1),
    plate: `AB ${1000 + i * 37}`,
    eta: `${2 + i} min`,
  }));
}

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 14, { animate: true });
  }, [center, map]);
  return null;
}

export default function LiveDriversMap({ category, pickup, onDriverSelect }) {
  const [drivers, setDrivers] = useState([]);
  const center = pickup || [5.3364, -4.0267];

  useEffect(() => {
    const all = ['eco', 'confort', 'premium'].flatMap(generateDrivers);
    setDrivers(all);
  }, []);

  const visible = drivers.filter(d => !category || d.category === category);

  return (
    <div className="w-full h-full rounded-3xl overflow-hidden">
      <MapContainer
        center={center}
        zoom={14}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        <MapRecenter center={center} />

        {/* Pickup marker */}
        {pickup && (
          <Marker position={pickup} icon={makePickupIcon()}>
            <Popup>
              <div className="text-xs font-semibold">📍 Votre position</div>
            </Popup>
          </Marker>
        )}

        {/* Driver markers */}
         {visible.map(driver => (
           <Marker
             key={driver.id}
             position={[driver.lat, driver.lng]}
             icon={makeCarIcon(CATEGORY_COLORS[driver.category])}
           >
             <Popup>
               <div className="text-xs space-y-1 min-w-[120px]">
                 <p className="font-bold text-slate-800">{driver.name}</p>
                 <p className="text-slate-500">⭐ {driver.rating} · {driver.plate}</p>
                 <p className="text-slate-500">🕐 {driver.eta}</p>
                 <button
                   onClick={() => onDriverSelect && onDriverSelect(driver)}
                   className="w-full mt-1 bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-bold py-1 rounded-lg transition-colors"
                 >
                   Choisir ce chauffeur
                 </button>
               </div>
             </Popup>
           </Marker>
         ))}
      </MapContainer>
    </div>
  );
}