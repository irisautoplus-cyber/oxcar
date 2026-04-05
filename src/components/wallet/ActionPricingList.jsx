import { Coins } from 'lucide-react';

const ACTION_ICONS = {
  UNLOCK_CONTACT: '📞',
  REPLY_REQUEST: '💬',
  POST_URGENT: '⚡',
  BOOST_24H: '🚀',
  AI_OPPORTUNITY: '🤖',
  VERIFY_SUPPLIER: '✅',
};

export default function ActionPricingList({ actions }) {
  if (!actions || actions.length === 0) return null;
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Coins className="w-5 h-5 text-orange-500" /> Tarif des actions
      </h3>
      <div className="space-y-2">
        {actions.map((a) => (
          <div key={a.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
            <div className="flex items-center gap-2">
              <span className="text-xl">{ACTION_ICONS[a.action_code] || '🔹'}</span>
              <span className="text-sm text-slate-700 font-medium">{a.label}</span>
            </div>
            <span className="bg-orange-100 text-orange-700 font-bold text-sm px-2 py-0.5 rounded-full">
              {a.cost_credits} crédits
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}