import { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';

export function useRequireAuth() {
  const { isAuthenticated } = useAuth();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [loginPromptAction, setLoginPromptAction] = useState('continuer');

  const requireAuth = (actionName = 'continuer') => {
    if (!isAuthenticated) {
      setLoginPromptAction(actionName);
      setShowLoginPrompt(true);
      return false;
    }
    return true;
  };

  return {
    isAuthenticated,
    showLoginPrompt,
    setShowLoginPrompt,
    loginPromptAction,
    requireAuth
  };
}