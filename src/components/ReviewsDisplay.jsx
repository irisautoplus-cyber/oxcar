import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Star, TrendingUp, Users, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReviewSubmitModal from './ReviewSubmitModal';
import { useState } from 'react';

export default function ReviewsDisplay({ itemType, itemId, itemName, onReviewAdded }) {
  const [showModal, setShowModal] = useState(false);

  const { data: reviews = [], refetch } = useQuery({
    queryKey: ['reviews', itemType, itemId],
    queryFn: () =>
      base44.entities.Review.filter(
        { item_type: itemType, item_id: itemId, status: 'approved' },
        '-created_date',
        50
      ),
  });

  // Calcul du score de confiance
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

  const trustScore = Math.round(
    (averageRating / 5) * 100 +
    Math.min(reviews.length * 2, 20) -
    Math.max(0, (5 - averageRating) * 5)
  );

  const getTrustColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const handleReviewAdded = () => {
    refetch();
    onReviewAdded?.();
  };

  return (
    <div className="space-y-6">
      {/* Score de confiance */}
      <div className={`rounded-xl p-6 border-2 ${getTrustColor(trustScore).replace('text-', 'border-')}`}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wide">Score de confiance</span>
            </div>
            <div className="text-4xl font-black">{trustScore}%</div>
            <p className="text-sm mt-2 opacity-75">
              Basé sur {reviews.length} avis · Note moyenne {averageRating}/5
            </p>
          </div>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl ${getTrustColor(trustScore)}`}>
            {trustScore}
          </div>
        </div>
      </div>

      {/* Résumé des notes */}
      {reviews.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-bold text-slate-800 mb-4">Résumé des évaluations</h3>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map(rating => {
              const count = reviews.filter(r => r.rating === rating).length;
              const percentage = Math.round((count / reviews.length) * 100);
              return (
                <div key={rating} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-20">
                    {Array(rating)
                      .fill(0)
                      .map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-orange-500 text-orange-500" />
                      ))}
                  </div>
                  <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-slate-600 w-12 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bouton ajouter avis */}
      <Button
        onClick={() => setShowModal(true)}
        className="w-full bg-orange-500 hover:bg-orange-600"
      >
        <Star className="w-4 h-4 mr-2" />
        Évaluer
      </Button>

      {/* Avis */}
      <div className="space-y-4">
        {reviews.length > 0 ? (
          reviews.map(review => (
            <div key={review.id} className="bg-white rounded-xl border border-slate-200 p-5">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex">
                      {Array(review.rating)
                        .fill(0)
                        .map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-orange-500 text-orange-500"
                          />
                        ))}
                    </div>
                    {review.verified_purchase && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                        ✓ Achat vérifié
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-slate-800">{review.reviewer_name}</p>
                  {review.title && (
                    <p className="font-medium text-slate-700 mt-1">{review.title}</p>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {new Date(review.created_date).toLocaleDateString('fr-FR')}
                </p>
              </div>

              {/* Comment */}
              <p className="text-slate-600 text-sm mb-3">{review.comment}</p>

              {/* Helpful button */}
              <button className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition-colors">
                <ThumbsUp className="w-4 h-4" />
                Utile ({review.helpful_count || 0})
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="font-medium">Aucun avis pour le moment</p>
            <p className="text-sm mt-1">Soyez le premier à évaluer</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <ReviewSubmitModal
          itemType={itemType}
          itemId={itemId}
          itemName={itemName}
          onClose={() => setShowModal(false)}
          onSuccess={handleReviewAdded}
        />
      )}
    </div>
  );
}