import { X } from 'lucide-react';

export default function PromoBanner({ ad, onClose }) {
  if (!ad) return null;

  return (
    <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white flex items-center gap-4 justify-between">
      <div className="flex items-center gap-4 flex-1">
        {ad.image_url && (
          <img src={ad.image_url} alt={ad.name} className="w-20 h-20 object-cover rounded-lg" />
        )}
        <div className="flex-1">
          <p className="text-sm font-semibold text-orange-100">Offre Premium</p>
          <h3 className="font-bold text-lg">{ad.name}</h3>
          {ad.price && <p className="text-orange-100 text-sm">{ad.price.toLocaleString('fr-FR')} FCFA</p>}
        </div>
      </div>
      <button onClick={onClose} className="text-white hover:text-orange-100 p-1 shrink-0">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}