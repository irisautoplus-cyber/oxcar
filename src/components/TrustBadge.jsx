import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Star, TrendingUp } from 'lucide-react';

export default function TrustBadge({ itemType, itemId, size = 'md' }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews-badge', itemType, itemId],
    queryFn: () =>
      base44.entities.Review.filter(
        { item_type: itemType, item_id: itemId, status: 'approved' },
        '-created_date',
        100
      ),
  });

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
    if (score >= 80) return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' };
    if (score >= 60) return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' };
    return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' };
  };

  const colors = getTrustColor(trustScore);

  if (reviews.length === 0) {
    return null;
  }

  const sizeMap = {
    sm: { badge: 'px-2 py-1 text-xs', score: 'text-sm font-black', icon: 'w-3 h-3' },
    md: { badge: 'px-3 py-1.5 text-sm', score: 'text-base font-bold', icon: 'w-4 h-4' },
    lg: { badge: 'px-4 py-2 text-base', score: 'text-lg font-bold', icon: 'w-5 h-5' },
  };

  const s = sizeMap[size];

  return (
    <div className={`${colors.bg} ${colors.text} ${colors.border} border rounded-full ${s.badge} inline-flex items-center gap-1.5 font-semibold`}>
      <TrendingUp className={s.icon} />
      <span className={s.score}>{trustScore}%</span>
      <span className="flex items-center gap-0.5">
        <Star className="w-3 h-3 fill-current" />
        {averageRating}
      </span>
    </div>
  );
}