import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Loader2, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function ReviewSubmitModal({ itemType, itemId, itemName, onClose, onSuccess }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || !comment.trim()) {
      setError('Veuillez noter et ajouter un commentaire');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const user = await base44.auth.me();
      await base44.entities.Review.create({
        item_type: itemType,
        item_id: itemId,
        item_name: itemName,
        reviewer_email: user.email,
        reviewer_name: user.full_name,
        rating,
        title,
        comment,
        verified_purchase: true,
        status: 'pending',
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError('Erreur lors de la soumission: ' + err.message);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Évaluer</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-slate-600 font-medium">{itemName}</p>

          {/* Rating */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">Votre note</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating
                        ? 'fill-orange-500 text-orange-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Titre (optionnel)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Excellent produit!"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400 text-sm"
              disabled={loading}
            />
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Commentaire</label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Partagez votre expérience..."
              rows="4"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400 resize-none text-sm"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-4">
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
              disabled={loading || !rating}
              className="flex-1 bg-orange-500 hover:bg-orange-600"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  Envoi...
                </>
              ) : (
                'Évaluer'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}