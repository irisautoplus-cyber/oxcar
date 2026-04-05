import { useState } from 'react';
import { X, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function DetourModal({ requestId, onSave, onClose }) {
  const [detourAddress, setDetourAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!detourAddress.trim()) return;
    setLoading(true);
    await onSave(detourAddress);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl overflow-hidden shadow-2xl">
        
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Navigation className="w-5 h-5" />
            <h2 className="font-bold">Ajouter un détour</h2>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">
              Adresse du détour *
            </label>
            <Textarea
              value={detourAddress}
              onChange={e => setDetourAddress(e.target.value)}
              placeholder="Ex: Pharmacie du Centre, Plateau"
              rows={3}
              className="resize-none"
              required
            />
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-xs text-purple-700 space-y-1">
            <p>🔄 <strong>Le détour sera ajouté à votre itinéraire.</strong></p>
            <p>Le chauffeur passera par ce lieu avant votre destination finale.</p>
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
              className="flex-1 bg-purple-500 hover:bg-purple-600"
              disabled={loading || !detourAddress.trim()}
            >
              {loading ? 'Ajout...' : 'Ajouter'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}