import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Bell, MessageSquare, Package, CheckCircle, X, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

function getIcon(type) {
  if (type === 'message') return <MessageSquare className="w-4 h-4 text-blue-500" />;
  if (type === 'order') return <Package className="w-4 h-4 text-green-500" />;
  if (type === 'delivery') return <Truck className="w-4 h-4 text-orange-500" />;
  return <Bell className="w-4 h-4 text-slate-500" />;
}

function getColor(type) {
  if (type === 'message') return 'border-blue-200 bg-blue-50';
  if (type === 'order') return 'border-green-200 bg-green-50';
  if (type === 'delivery') return 'border-orange-200 bg-orange-50';
  return 'border-slate-200 bg-slate-50';
}

export default function NotificationCenter({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const panelRef = useRef(null);
  const navigate = useNavigate();

  // Charger les notifications sauvegardées au montage
  useEffect(() => {
    if (!user?.email) return;
    const saved = JSON.parse(localStorage.getItem(`notifs_${user.email}`) || '[]');
    setNotifications(saved);
    setUnread(saved.filter(n => !n.read).length);
  }, [user?.email]);

  const saveNotifications = (notifs) => {
    localStorage.setItem(`notifs_${user.email}`, JSON.stringify(notifs.slice(0, 50)));
  };

  const addNotification = (notif) => {
    const n = { ...notif, id: Date.now(), read: false, date: new Date().toISOString() };
    setNotifications(prev => {
      const updated = [n, ...prev].slice(0, 50);
      saveNotifications(updated);
      return updated;
    });
    setUnread(prev => prev + 1);
    // Toast popup
    setToasts(prev => [...prev.slice(-2), n]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== n.id)), 5000);
  };

  // Subscribe aux nouveaux messages
  useEffect(() => {
    if (!user?.email) return;

    const unsub = base44.entities.ChatMessage.subscribe((event) => {
      if (event.type === 'create' && event.data?.recipient_email === user.email) {
        addNotification({
          type: 'message',
          title: 'Nouveau message',
          body: `${event.data.sender_name || event.data.sender_email} : ${event.data.content?.substring(0, 60)}...`,
          route: '/messages',
        });
      }
    });

    return () => unsub();
  }, [user?.email]);

  // Subscribe aux nouvelles demandes de transport (pour chauffeurs)
  useEffect(() => {
    if (!user?.email) return;

    const unsub = base44.entities.TaxiRequest.subscribe((event) => {
      // Notification au chauffeur assigné si la course est acceptée
      if (event.type === 'update' && event.data?.driver_email === user.email) {
        if (event.data?.status === 'acceptée') {
          addNotification({
            type: 'delivery',
            title: 'Course confirmée !',
            body: `De ${event.data.pickup_address} → ${event.data.dropoff_address}`,
            route: '/delivery',
          });
        }
      }
      // Notification au client si un chauffeur accepte
      if (event.type === 'update' && event.data?.status === 'acceptée') {
        addNotification({
          type: 'delivery',
          title: 'Chauffeur trouvé !',
          body: `${event.data.driver_name || 'Un chauffeur'} a accepté votre course.`,
          route: '/delivery',
        });
      }
    });

    return () => unsub();
  }, [user?.email]);

  // Fermer le panel si clic extérieur
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      saveNotifications(updated);
      return updated;
    });
    setUnread(0);
  };

  const handleNotifClick = (notif) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === notif.id ? { ...n, read: true } : n);
      saveNotifications(updated);
      return updated;
    });
    setUnread(prev => Math.max(0, prev - (notif.read ? 0 : 1)));
    setOpen(false);
    if (notif.route) navigate(notif.route);
  };

  const clearAll = () => {
    setNotifications([]);
    setUnread(0);
    localStorage.removeItem(`notifs_${user.email}`);
  };

  if (!user) return null;

  return (
    <>
      {/* Cloche */}
      <div className="relative" ref={panelRef}>
        <button
          onClick={() => setOpen(o => !o)}
          className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Bell className="w-5 h-5 text-slate-600" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {/* Panel déroulant */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-11 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-slate-600" />
                  <span className="font-bold text-slate-800 text-sm">Notifications</span>
                  {unread > 0 && (
                    <span className="bg-red-100 text-red-600 text-xs font-bold px-1.5 py-0.5 rounded-full">{unread}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unread > 0 && (
                    <button onClick={markAllRead} className="text-xs text-blue-600 hover:underline">Tout lire</button>
                  )}
                  {notifications.length > 0 && (
                    <button onClick={clearAll} className="text-xs text-slate-400 hover:text-red-500">Effacer</button>
                  )}
                </div>
              </div>

              {/* Liste */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-10 text-center">
                    <Bell className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">Aucune notification</p>
                  </div>
                ) : (
                  notifications.map(notif => (
                    <button
                      key={notif.id}
                      onClick={() => handleNotifClick(notif)}
                      className={`w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors flex items-start gap-3 ${!notif.read ? 'bg-blue-50/40' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${getColor(notif.type)}`}>
                        {getIcon(notif.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-slate-800 truncate">{notif.title}</p>
                          {!notif.read && <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{notif.body}</p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {new Date(notif.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Toast popups (coin bas-droit) */}
      <div className="fixed bottom-24 right-4 z-50 space-y-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 80 }}
              className={`pointer-events-auto w-72 bg-white rounded-xl shadow-xl border flex items-start gap-3 p-3 ${getColor(toast.type)}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${getColor(toast.type)}`}>
                {getIcon(toast.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800">{toast.title}</p>
                <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{toast.body}</p>
              </div>
              <button
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-slate-300 hover:text-slate-500 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}