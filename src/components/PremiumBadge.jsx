import { Star, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function PremiumBadge({ userEmail, showText = true }) {
  const { data: subscription } = useQuery({
    queryKey: ['user-premium', userEmail],
    queryFn: async () => {
      if (!userEmail) return null;
      const subs = await base44.entities.UserSubscription.filter({
        user_email: userEmail,
        status: 'active',
      });
      return subs?.[0] || null;
    },
    enabled: !!userEmail,
  });

  if (!subscription) return null;

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-full">
      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
      {showText && <span className="text-xs font-bold text-amber-700 capitalize">{subscription.subscription_type}</span>}
    </div>
  );
}