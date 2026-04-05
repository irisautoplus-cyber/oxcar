import React, { createContext, useContext, useState, useCallback } from 'react';

const AINotificationContext = createContext();

export const AINotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notification) => {
    const id = Date.now();
    const newNotif = {
      id,
      timestamp: new Date(),
      ...notification,
    };

    setNotifications(prev => [...prev, newNotif]);

    // Auto-dismiss after 8 seconds
    if (notification.autoDismiss !== false) {
      setTimeout(() => {
        removeNotification(id);
      }, 8000);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const updateNotification = useCallback((id, updates) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, ...updates } : n)
    );
  }, []);

  return (
    <AINotificationContext.Provider value={{ notifications, addNotification, removeNotification, updateNotification }}>
      {children}
    </AINotificationContext.Provider>
  );
};

export const useAINotification = () => {
  const context = useContext(AINotificationContext);
  if (!context) {
    throw new Error('useAINotification must be used within AINotificationProvider');
  }
  return context;
};