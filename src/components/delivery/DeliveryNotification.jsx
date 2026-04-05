import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Truck, X } from 'lucide-react';

export default function DeliveryNotification({ notification }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const config = {
    in_progress: {
      icon: Truck,
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      iconColor: 'text-blue-600',
      title: 'En route !',
    },
    arrived: {
      icon: AlertCircle,
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      iconColor: 'text-yellow-600',
      title: 'Arrivée !',
    },
    delivered: {
      icon: CheckCircle2,
      bg: 'bg-green-50',
      border: 'border-green-200',
      iconColor: 'text-green-600',
      title: 'Livré !',
    },
  };

  const { icon: Icon, bg, border, iconColor, title } = config[notification.type] || config.in_progress;

  return (
    <div className={`fixed top-20 right-6 z-50 ${bg} border ${border} rounded-xl p-4 shadow-lg animate-pulse max-w-sm`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-6 h-6 ${iconColor} shrink-0 mt-0.5`} />
        <div className="flex-1">
          <p className="font-bold text-sm text-slate-800">{title}</p>
          <p className="text-sm text-slate-600 mt-0.5">{notification.message}</p>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="text-slate-400 hover:text-slate-600 shrink-0">
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}