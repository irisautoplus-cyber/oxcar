import { Clock, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

const TX_CONFIG = {
  earn: { label: 'Recharge', color: 'text-green-600', bg: 'bg-green-100', icon: ArrowUpCircle, sign: '+' },
  spend: { label: 'Dépense', color: 'text-red-600', bg: 'bg-red-100', icon: ArrowDownCircle, sign: '-' },
  refund: { label: 'Remboursement', color: 'text-blue-600', bg: 'bg-blue-100', icon: ArrowUpCircle, sign: '+' },
  convert: { label: 'Conversion', color: 'text-purple-600', bg: 'bg-purple-100', icon: ArrowDownCircle, sign: '-' },
};

export default function CreditHistory({ transactions }) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-slate-400">
        <Clock className="w-10 h-10 mx-auto mb-2 opacity-40" />
        <p className="text-sm">Aucune transaction pour l'instant</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-slate-500" /> Historique
      </h3>
      <div className="space-y-2">
        {transactions.slice(0, 15).map((tx) => {
          const cfg = TX_CONFIG[tx.transaction_type] || TX_CONFIG.spend;
          const Icon = cfg.icon;
          const desc = tx.description?.startsWith('Stripe:')
            ? `Achat crédits${tx.metadata?.pack_name ? ` — ${tx.metadata.pack_name}` : ''}`
            : tx.description;
          return (
            <div key={tx.id} className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
              <div className={`w-9 h-9 ${cfg.bg} rounded-lg flex items-center justify-center shrink-0`}>
                <Icon className={`w-4 h-4 ${cfg.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{desc}</p>
                <p className="text-xs text-slate-400">
                  {tx.created_date ? formatDistanceToNow(new Date(tx.created_date), { addSuffix: true, locale: fr }) : ''}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className={`font-bold text-sm ${cfg.color}`}>
                  {cfg.sign}{tx.amount}
                </p>
                {tx.balance_after != null && (
                  <p className="text-xs text-slate-400">solde: {tx.balance_after}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}