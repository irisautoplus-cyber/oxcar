import { useState } from 'react';
import { X, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function EditDestinationModal({ requestId, currentDestination, onSave, onClose }) {
  const [newDestination, setNewDestination] = useState(currentDestination || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newDestination.trim()) return;
    setLoading(true);
    await onSave(newDestination);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl overflow-hidden shadow-2xl">
        
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <MapPin className="w-5 h-5" />
            <h2 className="font-bold">Changer la destination</h2>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">
              Destination actuelle
            </label>
            <div className="bg-slate-100 rounded-xl px-3 py-2.5 text-sm text-slate-600 border border-slate-200">
              {currentDestination || 'Non défini'}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">
              Nouvelle destination *
            </label>
            <Textarea
              value={newDestination}
              onChange={e => setNewDestination(e.target.value)}
              placeholder="Ex: Rue du Commerce, Cocody"
              rows={3}
              className="resize-none"
              required
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700">
            ℹ️ Le chauffeur sera notifié du changement de destination.
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-500 hover:bg-blue-600"
              disabled={loading || !newDestination.trim()}
            >
              {loading ? 'Sauvegarde...' : 'Valider'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}