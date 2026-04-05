import { CheckCircle, Circle, Clock, XCircle, Car, MapPin } from 'lucide-react';

const STEPS = [
  { key: 'en_attente', label: 'En attente', desc: 'Votre demande a été envoyée', icon: Clock },
  { key: 'acceptée', label: 'Acceptée', desc: 'Un chauffeur a accepté votre course', icon: Car },
  { key: 'en_cours', label: 'En cours', desc: 'Votre course est en cours', icon: MapPin },
  { key: 'terminée', label: 'Terminé', desc: 'Course terminée avec succès', icon: CheckCircle },
];

const STATUS_INDEX = {
  en_attente: 0,
  acceptée: 1,
  en_cours: 2,
  terminée: 3,
  annulée: -1,
};

export default function OrderTracker({ request }) {
  const currentIndex = STATUS_INDEX[request.status] ?? 0;
  const isCancelled = request.status === 'annulée';
  const progress = isCancelled ? 0 : Math.round((currentIndex / (STEPS.length - 1)) * 100);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-orange-500" />
            {request.pickup_address}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 ml-5.5">→ {request.dropoff_address}</p>
        </div>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
          isCancelled ? 'bg-red-100 text-red-600' :
          request.status === 'terminée' ? 'bg-green-100 text-green-700' :
          request.status === 'en_cours' ? 'bg-orange-100 text-orange-700' :
          request.status === 'acceptée' ? 'bg-blue-100 text-blue-700' :
          'bg-yellow-100 text-yellow-700'
        }`}>
          {isCancelled ? '✕ Annulée' : STEPS[currentIndex]?.label}
        </span>
      </div>

      {/* Progress bar */}
      {!isCancelled && (
        <div className="mb-5">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Progression</span>
            <span className="font-semibold text-orange-500">{progress}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Steps */}
      {!isCancelled ? (
        <div className="flex items-start gap-0">
          {STEPS.map((step, idx) => {
            const isDone = idx < currentIndex;
            const isActive = idx === currentIndex;
            const Icon = step.icon;
            return (
              <div key={step.key} className="flex flex-col items-center flex-1">
                <div className="flex items-center w-full">
                  {idx > 0 && (
                    <div className={`flex-1 h-0.5 ${isDone || isActive ? 'bg-orange-400' : 'bg-slate-200'} transition-colors duration-500`} />
                  )}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-500 ${
                    isDone ? 'bg-green-500 text-white' :
                    isActive ? 'bg-orange-500 text-white ring-4 ring-orange-100' :
                    'bg-slate-100 text-slate-400'
                  }`}>
                    {isDone ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 ${isDone ? 'bg-orange-400' : 'bg-slate-200'} transition-colors duration-500`} />
                  )}
                </div>
                <p className={`text-xs mt-1.5 text-center font-medium ${isActive ? 'text-orange-600' : isDone ? 'text-green-600' : 'text-slate-400'}`}>
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg p-3">
          <XCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-sm text-red-600">Cette course a été annulée.</p>
        </div>
      )}

      {/* Meta */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
        <span>{request.vehicle_type && `🚗 ${request.vehicle_type.charAt(0).toUpperCase() + request.vehicle_type.slice(1)}`}</span>
        {request.estimated_price && <span className="font-semibold text-orange-500">{Number(request.estimated_price).toLocaleString('fr-FR')} FCFA</span>}
        <span>{new Date(request.created_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  );
}