import { useState, useEffect } from 'react';
import { X, Zap, TrendingUp, Clock, ShoppingBag, Car, Wrench, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ALERT_POOL = [
{ id: 1, type: 'flash', icon: '⚡', title: 'Vente Flash !', msg: 'iPhone 13 à -40% — plus que 3 en stock !', route: '/flash-sales', color: '#dc2626', urgency: true },
{ id: 2, type: 'transport', icon: '🛵', title: 'Chauffeur disponible', msg: 'Un taxi moto à 2 min de vous vient de se connecter', route: '/transport', color: '#f97316' },
{ id: 3, type: 'opportunity', icon: '💼', title: 'Nouvelle opportunité', msg: 'Mission de revente téléphones — budget 500 000 FCFA', route: '/opportunities', color: '#7c3aed' },
{ id: 4, type: 'service', icon: '🔧', title: 'Artisan disponible', msg: 'Électricien certifié disponible maintenant à Cocody', route: '/services', color: '#059669' },
{ id: 5, type: 'flash', icon: '🔥', title: 'Vente se termine !', msg: 'Plus que 18 min pour profiter de -35% sur les téléviseurs', route: '/flash-sales', color: '#dc2626', urgency: true },
{ id: 6, type: 'marketplace', icon: '📦', title: 'Produit tendance', msg: '47 personnes regardent ce produit en ce moment', route: '/marketplace', color: '#2563eb' },
{ id: 7, type: 'opportunity', icon: '🤝', title: 'Partenariat urgent', msg: 'Recherche associé pour franchise alimentaire — Abidjan', route: '/opportunities', color: '#7c3aed' },
{ id: 8, type: 'service', icon: '💇', title: 'Coiffeur disponible', msg: 'Salon de coiffure à domicile — disponible aujourd\'hui', route: '/services', color: '#059669' }];


let alertIndex = 0;

export default function AlertsSystem() {
  const [alerts, setAlerts] = useState([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [showPermission, setShowPermission] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Show permission request after 5s
    const permTimer = setTimeout(() => {
      if (!localStorage.getItem('alerts_accepted')) {
        setShowPermission(true);
      } else {
        startAlerts();
      }
    }, 5000);
    return () => clearTimeout(permTimer);
  }, []);

  const startAlerts = () => {
    setPermissionGranted(true);
    // First alert after 8s
    const first = setTimeout(() => pushAlert(), 8000);
    // Then every 25-45s
    const interval = setInterval(() => pushAlert(), 30000 + Math.random() * 15000);
    return () => {clearTimeout(first);clearInterval(interval);};
  };

  const pushAlert = () => {
    const alert = ALERT_POOL[alertIndex % ALERT_POOL.length];
    alertIndex++;
    const newAlert = { ...alert, uid: Date.now() };
    setAlerts((prev) => [...prev.slice(-2), newAlert]); // max 3 at once
    // Auto-dismiss after 6s
    setTimeout(() => dismissAlert(newAlert.uid), 6000);
  };

  const dismissAlert = (uid) => {
    setAlerts((prev) => prev.filter((a) => a.uid !== uid));
  };

  const handleClick = (alert) => {
    dismissAlert(alert.uid);
    navigate(alert.route);
  };

  const acceptAlerts = () => {
    localStorage.setItem('alerts_accepted', '1');
    setShowPermission(false);
    startAlerts();
  };

  return (
    <>
      {/* Permission request */}
      {showPermission &&
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-white rounded-2xl shadow-2xl border border-orange-100 p-4 w-[320px] animate-slide-down">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}>
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800 text-sm">Activer les alertes OptiMarket ?</p>
              <p className="text-xs text-slate-500 mt-0.5">Recevez les ventes flash, offres urgentes et opportunités en temps réel.</p>
            </div>
            <button onClick={() => setShowPermission(false)} className="text-slate-300 hover:text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-2 mt-3">
            <button
            onClick={acceptAlerts}
            className="flex-1 text-white text-sm font-bold py-2 rounded-xl transition-opacity hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}>
            
              🔔 Activer
            </button>
            <button
            onClick={() => setShowPermission(false)}
            className="flex-1 text-slate-500 text-sm py-2 rounded-xl border border-slate-200 hover:bg-slate-50">
            
              Plus tard
            </button>
          </div>
        </div>
      }

      {/* Alert toasts */}
      <div className="fixed bottom-28 right-4 z-50 space-y-2 max-w-[300px]">
        {alerts.map((alert) =>
        <div
          key={alert.uid}
          className="bg-white rounded-2xl shadow-2xl overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
          style={{ border: `2px solid ${alert.color}20` }}
          onClick={() => handleClick(alert)}>
          
            {/* Top color bar */}
            
            
            <div className="p-3 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ background: `${alert.color}15` }}>
                {alert.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold truncate" style={{ color: alert.color }}>
                    {alert.urgency && <span className="animate-pulse mr-1">●</span>}
                    {alert.title}
                  </p>
                  <button
                  onClick={(e) => {e.stopPropagation();dismissAlert(alert.uid);}}
                  className="text-slate-300 hover:text-slate-500 shrink-0">
                  
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 leading-tight mt-0.5">{alert.msg}</p>
                <p className="text-xs font-semibold mt-1.5" style={{ color: alert.color }}>
                  Voir maintenant →
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>);

}