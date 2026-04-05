import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const CATEGORIES = [
  { key: 'cleanliness', label: '🧼 Propreté', emoji: '🧼' },
  { key: 'safety', label: '🛡️ Sécurité', emoji: '🛡️' },
  { key: 'communication', label: '💬 Communication', emoji: '💬' },
  { key: 'driving', label: '🚗 Conduite', emoji: '🚗' },
];

export default function RatingModal({ recipientName, raterType, onSubmit, onClose }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [categories, setCategories] = useState({
    cleanliness: 0,
    safety: 0,
    communication: 0,
    driving: 0,
  });
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert('Veuillez donner une note');
      return;
    }

    setLoading(true);
    await onSubmit({
      rating,
      categories,
      comment,
    });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl overflow-hidden shadow-2xl">
        
        <div className="bg-slate-900 px-5 py-4 flex items-center justify-between">
          <h2 className="text-white font-bold">Évaluer votre {raterType === 'client' ? 'chauffeur' : 'client'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          
          {/* Main rating */}
          <div className="text-center">
            <p className="text-slate-600 text-sm mb-3 font-medium">{recipientName}</p>
            <div className="flex justify-center gap-2 mb-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-10 h-10 transition-colors ${
                      (hoveredRating || rating) >= star
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-500">
              {rating === 0 ? 'Donnez une note' : `${rating}/5 étoiles`}
            </p>
          </div>

          {/* Category ratings */}
          {raterType === 'client' && (
            <div className="bg-slate-50 rounded-xl p-4 space-y-3">
              {CATEGORIES.map(cat => (
                <div key={cat.key} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{cat.emoji} {cat.label}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setCategories({...categories, [cat.key]: star})}
                        className="transition-transform hover:scale-105"
                      >
                        <Star
                          className={`w-4 h-4 transition-colors ${
                            categories[cat.key] >= star
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-slate-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Comment */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">
              Commentaire (optionnel)
            </label>
            <Textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Partagez votre expérience..."
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={loading}
            >
              Passer
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-orange-500 hover:bg-orange-600"
              disabled={loading || rating === 0}
            >
              {loading ? 'Envoi...' : 'Valider'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}