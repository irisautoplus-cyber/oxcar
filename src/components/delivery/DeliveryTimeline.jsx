import { Clock, CheckCircle2, AlertCircle, Truck } from 'lucide-react';

export default function DeliveryTimeline({ delivery }) {
  const timeline = [
    {
      status: 'en_attente',
      label: 'Commande reçue',
      icon: AlertCircle,
      completed: true,
      time: new Date(delivery.created_date),
    },
    {
      status: 'en_cours',
      label: 'Livraison en cours',
      icon: Truck,
      completed: delivery.status === 'en_cours' || delivery.status === 'arrivée' || delivery.status === 'terminée',
      time: null,
    },
    {
      status: 'arrivée',
      label: 'Arrivée',
      icon: AlertCircle,
      completed: delivery.status === 'arrivée' || delivery.status === 'terminée',
      time: null,
    },
    {
      status: 'terminée',
      label: 'Livré',
      icon: CheckCircle2,
      completed: delivery.status === 'terminée',
      time: null,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
      <h2 className="font-bold text-slate-800 mb-4">Statut de la livraison</h2>
      
      <div className="space-y-4">
        {timeline.map((step, idx) => {
          const Icon = step.icon;
          const isActive = delivery.status === step.status;
          const isCompleted = step.completed;

          return (
            <div key={step.status}>
              {/* Step */}
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  isCompleted
                    ? 'bg-green-100'
                    : isActive
                    ? 'bg-blue-100 animate-pulse'
                    : 'bg-slate-100'
                }`}>
                  <Icon className={`w-5 h-5 ${
                    isCompleted
                      ? 'text-green-600'
                      : isActive
                      ? 'text-blue-600'
                      : 'text-slate-400'
                  }`} />
                </div>
                <div className="flex-1">
                  <p className={`font-semibold text-sm ${
                    isActive
                      ? 'text-blue-600'
                      : isCompleted
                      ? 'text-slate-800'
                      : 'text-slate-500'
                  }`}>
                    {step.label}
                  </p>
                  {step.time && (
                    <p className="text-xs text-slate-500">
                      {step.time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
              </div>

              {/* Connector line */}
              {idx < timeline.length - 1 && (
                <div className={`ml-5 w-0.5 h-6 ${
                  isCompleted || isActive ? 'bg-green-300' : 'bg-slate-200'
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}