import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Star, Check, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ReviewsModeration() {
  const [loading, setLoading] = useState({});

  const { data: pendingReviews = [], refetch } = useQuery({
    queryKey: ['pending-reviews'],
    queryFn: () =>
      base44.entities.Review.filter({ status: 'pending' }, '-created_date', 100),
    refetchInterval: 5000,
  });

  const handleReviewAction = async (reviewId, action) => {
    setLoading(prev => ({ ...prev, [reviewId]: true }));
    try {
      await base44.functions.invoke('moderateReview', {
        review_id: reviewId,
        action,
      });
      refetch();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(prev => ({ ...prev, [reviewId]: false }));
    }
  };

  if (pendingReviews.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <Check className="w-12 h-12 mx-auto mb-3 text-green-300" />
        <p className="font-medium">Tous les avis ont été modérés</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pendingReviews.map(review => (
        <div key={review.id} className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className="font-semibold text-slate-800">{review.reviewer_name}</p>
              <p className="text-sm text-slate-600">{review.item_name}</p>
              <div className="flex items-center gap-2 mt-2">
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
                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">
                  À modérer
                </span>
              </div>
            </div>
          </div>

          {review.title && (
            <p className="font-medium text-slate-800 mb-2">{review.title}</p>
          )}
          <p className="text-slate-600 text-sm mb-4 p-3 bg-slate-50 rounded">
            {review.comment}
          </p>

          <p className="text-xs text-slate-500 mb-4">
            {new Date(review.created_date).toLocaleString('fr-FR')}
          </p>

          <div className="flex gap-2">
            <Button
              onClick={() => handleReviewAction(review.id, 'approve')}
              disabled={loading[review.id]}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {loading[review.id] ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Traitement...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Approuver
                </>
              )}
            </Button>
            <Button
              onClick={() => handleReviewAction(review.id, 'reject')}
              disabled={loading[review.id]}
              variant="destructive"
              className="flex-1"
            >
              {loading[review.id] ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Traitement...
                </>
              ) : (
                <>
                  <X className="w-4 h-4 mr-2" />
                  Rejeter
                </>
              )}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}