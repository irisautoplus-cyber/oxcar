import { useState } from 'react';
import { useAINotification } from '@/lib/AINotificationContext';
import { X, Sparkles, CheckCircle, AlertCircle, Clock, Bell } from 'lucide-react';

const statusConfig = {
  info: { icon: Sparkles, color: 'bg-blue-50 border-blue-200', textColor: 'text-blue-700', iconColor: 'text-blue-500' },
  success: { icon: CheckCircle, color: 'bg-green-50 border-green-200', textColor: 'text-green-700', iconColor: 'text-green-500' },
  error: { icon: AlertCircle, color: 'bg-red-50 border-red-200', textColor: 'text-red-700', iconColor: 'text-red-500' },
  pending: { icon: Clock, color: 'bg-orange-50 border-orange-200', textColor: 'text-orange-700', iconColor: 'text-orange-500' },
};

export default function AINotificationCenter() {
  const { notifications, removeNotification } = useAINotification();
  const [open, setOpen] = useState(false);

  if (notifications.length === 0) return null;

  return (
    <div className="relative">
      {/* Bell button avec badge */}
      <button
        onClick={() => setOpen(o => !o)}
        className="relative flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 hover:bg-blue-100 transition-colors"
      >
        <Sparkles className="w-4 h-4 text-blue-500" />
        <span className="text-sm font-semibold text-blue-700">Notifs</span>
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
          {notifications.length}
        </span>
      </button>

      {/* Dropdown notifications */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 z-50 space-y-2">
          {notifications.map(notif => {
            const config = statusConfig[notif.status] || statusConfig.info;
            const Icon = config.icon;
            return (
              <div
                key={notif.id}
                className={`${config.color} border rounded-lg p-3 flex gap-3 items-start shadow-lg`}
              >
                <Icon className={`w-4 h-4 ${config.iconColor} shrink-0 mt-0.5`} />
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold text-xs ${config.textColor}`}>{notif.title}</p>
                  {notif.message && (
                    <p className={`text-xs ${config.textColor} opacity-90 mt-0.5`}>{notif.message}</p>
                  )}
                </div>
                <button onClick={() => removeNotification(notif.id)} className={`${config.textColor} hover:opacity-70`}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}