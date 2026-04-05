import { useState, useEffect } from 'react';
import { MapPin, Navigation, AlertTriangle, Zap, Volume2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AINavigation({ pickupAddress, dropoffAddress, vehicleType, estimatedTime }) {
  const [isListening, setIsListening] = useState(false);
  const [voiceCommand, setVoiceCommand] = useState('');
  const [routeInfo, setRouteInfo] = useState(null);
  const [trafficAlerts, setTrafficAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Simuler l'analyse de route intelligente
  useEffect(() => {
    if (pickupAddress && dropoffAddress) {
      setLoading(true);
      const timer = setTimeout(() => {
        // Simulation des données de route
        setRouteInfo({
          distance: 12.5,
          duration: estimatedTime || 25,
          trafficLevel: Math.random() > 0.5 ? 'modéré' : 'fluide',
          bestRoute: 'Via Boulevard Principal (moins embouteillé)',
          congestionPercentage: Math.floor(Math.random() * 60) + 10,
        });

        // Générer des alertes aléatoires
        const alerts = [];
        if (Math.random() > 0.6) alerts.push({ type: 'travaux', location: 'Rond-point Mermoz', distance: 2.3 });
        if (Math.random() > 0.7) alerts.push({ type: 'accident', location: 'Rue du Commerce', distance: 4.1 });
        if (Math.random() > 0.8) alerts.push({ type: 'zone_dangereuse', location: 'Marché Central', distance: 1.5 });
        setTrafficAlerts(alerts);
        setLoading(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [pickupAddress, dropoffAddress, estimatedTime]);

  const startVoiceCommand = () => {
    setIsListening(true);
    setVoiceCommand('🎤 En écoute...');
    
    const timer = setTimeout(() => {
      const commands = [
        'appeler le chauffeur',
        'afficher les alternatives',
        'activer les alertes',
        'annuler la course'
      ];
      const random = commands[Math.floor(Math.random() * commands.length)];
      setVoiceCommand(`✓ Entendu: "${random}"`);
      setIsListening(false);
    }, 2000);

    return () => clearTimeout(timer);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 mb-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-orange-500" />
        <h3 className="text-lg font-bold text-slate-800">Navigation IA Intelligente</h3>
      </div>

      {/* Route Info */}
      {loading ? (
        <div className="flex items-center justify-center py-6 text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Calcul de l'itinéraire...
        </div>
      ) : routeInfo ? (
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase">Distance</p>
              <p className="text-2xl font-bold text-slate-800">{routeInfo.distance} km</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase">Durée</p>
              <p className="text-2xl font-bold text-blue-600">{routeInfo.duration} min</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase">Trafic</p>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-6 h-6 rounded-full bg-green-500" />
                <span className="text-sm font-semibold text-green-700 capitalize">{routeInfo.trafficLevel}</span>
              </div>
            </div>
          </div>
          <p className="text-sm text-blue-700 bg-white rounded-lg px-3 py-2 border border-blue-100">
            <Navigation className="w-4 h-4 inline mr-2" />
            <strong>Route recommandée:</strong> {routeInfo.bestRoute}
          </p>
        </div>
      ) : null}

      {/* Traffic Alerts */}
      {trafficAlerts.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            Alertes sur votre route
          </p>
          {trafficAlerts.map((alert, idx) => (
            <div key={idx} className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-orange-700 capitalize">{alert.type.replace('_', ' ')}</p>
                <p className="text-xs text-orange-600">{alert.location} - à {alert.distance} km</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Voice Assistant */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
        <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-blue-500" />
          Assistant Vocale
        </p>
        <div className="space-y-2">
          <button
            onClick={startVoiceCommand}
            disabled={isListening}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            🎤 {isListening ? 'En écoute...' : 'Commande vocale'}
          </button>
          {voiceCommand && (
            <p className="text-sm text-slate-700 bg-white rounded-lg px-3 py-2 text-center border border-slate-200">
              {voiceCommand}
            </p>
          )}
          <p className="text-xs text-slate-500 text-center">
            Dites: "appeler", "alerte", "annuler"...
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" className="text-xs">
          📱 Appeler le chauffeur
        </Button>
        <Button variant="outline" size="sm" className="text-xs">
          🔄 Routes alternatives
        </Button>
      </div>
    </div>
  );
}