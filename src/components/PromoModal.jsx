import { X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export default function PromoModal({ ad, open, onClose }) {
  if (!ad) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <div className="relative text-center">
          <button
            onClick={onClose}
            className="absolute top-0 right-0 text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>

          {ad.image_url && (
            <img src={ad.image_url} alt={ad.name} className="w-full h-48 object-cover rounded-lg mb-4" />
          )}

          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-3 py-1 rounded-full text-xs font-bold inline-block mb-3">
            ⭐ OFFRE PREMIUM
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-2">{ad.name}</h2>
          {ad.description && <p className="text-slate-600 text-sm mb-4">{ad.description}</p>}

          {ad.price && (
            <div className="text-3xl font-bold text-orange-500 mb-4">
              {ad.price.toLocaleString('fr-FR')} FCFA
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition-colors"
          >
            Voir l'offre
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}