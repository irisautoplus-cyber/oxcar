import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Loader2, Phone, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AccidentDetection({ taxiRequestId, onAccidentDetected }) {
  const [detectionActive, setDetectionActive] = useState(false);
  const [alertStatus, setAlertStatus] = useState(null);
  const [checkingAccidents, setCheckingAccidents] = useState(false);
  const [nearbyAccidents, setNearbyAccidents] = useState([]);

  // Simuler la détection d'accidents
  const checkForAccidents = async () => {
    setCheckingAccidents(true);
    
    // Simulation d'une requête API
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Simuler la détection d'accidents aléatoires
    const accidentsDetected = Math.random() > 0.7;
    
    if (accidentsDetected) {
      const incidents = [
        {
          id: 1,
          type: 'accident_léger',
          location: 'Carrefour Avenue Princière',
          distance: 0.8,
          severity: 'faible',
          time: '2 min',
          vehicles: 2,
        },
        {
          id: 2,
          type: 'accident_grave',
          location: 'Pont de la Rivière',
          distance: 2.1,
          severity: 'moyen',
          time: '5 min',
          vehicles: 3,
        },
      ];
      setNearbyAccidents(incidents.slice(0, Math.random() > 0.5 ? 1 : 2));
      setAlertStatus('detected');
      onAccidentDetected?.();
    } else {
      setAlertStatus('clear');
      setNearbyAccidents([]);
    }
    
    setCheckingAccidents(false);
  };

  useEffect(() => {
    if (detectionActive) {
      const interval = setInterval(checkForAccidents, 8000);
      checkForAccidents(); // Vérification immédiate
      return () => clearInterval(interval);
    }
  }, [detectionActive]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <h3 className="text-lg font-bold text-slate-800">Détection d'Accidents</h3>
        </div>
        <Button
          size="sm"
          variant={detectionActive ? 'default' : 'outline'}
          onClick={() => setDetectionActive(!detectionActive)}
          className={detectionActive ? 'bg-red-500 hover:bg-red-600' : ''}
        >
          {detectionActive ? '🔴 Actif' : '⚪ Inactif'}
        </Button>
      </div>

      {/* Status */}
      {detectionActive && (
        <div className="space-y-4">
          {checkingAccidents ? (
            <div className="flex items-center justify-center py-6 text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Vérification en cours...
            </div>
          ) : alertStatus === 'clear' ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-green-700">Route sûre ✓</p>
                <p className="text-xs text-green-600 mt-0.5">Aucun accident détecté à proximité</p>
              </div>
            </div>
          ) : alertStatus === 'detected' && nearbyAccidents.length > 0 ? (
            <div className="space-y-3">
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-sm font-bold text-red-700 flex items-center gap-2 mb-3">
                  <AlertCircle className="w-4 h-4" />
                  ⚠️ Accidents détectés à proximité!
                </p>
                <div className="space-y-2">
                  {nearbyAccidents.map(accident => (
                    <div key={accident.id} className="bg-white rounded-lg p-3 border border-red-100">
                      <p className="text-sm font-semibold text-slate-800 flex items-start gap-2">
                        <span className={`inline-block w-2.5 h-2.5 rounded-full mt-1 ${
                          accident.severity === 'grave' ? 'bg-red-600' : 'bg-orange-500'
                        }`} />
                        {accident.location}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-slate-600 mt-2">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {accident.distance} km
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {accident.time}
                        </span>
                        <span>🚗 {accident.vehicles} véhicules</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Emergency Button */}
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 flex items-center justify-center gap-2">
                <Phone className="w-4 h-4" />
                🚨 Appeler les secours
              </Button>

              {/* Alternative Routes */}
              <Button variant="outline" className="w-full">
                🔄 Itinéraires alternatifs
              </Button>
            </div>
          ) : null}
        </div>
      )}

      {!detectionActive && (
        <div className="bg-slate-50 rounded-xl p-4 text-center">
          <p className="text-sm text-slate-600">
            Activez la détection d'accidents pour une protection maximale
          </p>
        </div>
      )}
    </div>
  );
}