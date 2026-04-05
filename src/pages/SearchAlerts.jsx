import { useAuth } from '@/lib/AuthContext';
import SearchAlertManager from '../components/SearchAlertManager';
import { AlertCircle } from 'lucide-react';

export default function SearchAlerts() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="p-6 lg:p-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-blue-800 mb-1">Connexion requise</h2>
            <p className="text-blue-700">Connectez-vous pour créer des alertes de recherche.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <SearchAlertManager />
    </div>
  );
}