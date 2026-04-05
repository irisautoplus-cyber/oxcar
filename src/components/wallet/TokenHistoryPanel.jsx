import { ArrowUpRight, ArrowDownLeft, ArrowRightLeft, Gift, Zap } from 'lucide-react';

const getTransactionIcon = (type) => {
  const icons = {
    earn: <Gift className="w-4 h-4 text-green-600" />,
    spend: <Zap className="w-4 h-4 text-red-600" />,
    transfer: <ArrowRightLeft className="w-4 h-4 text-blue-600" />,
    convert: <ArrowDownLeft className="w-4 h-4 text-orange-600" />,
  };
  return icons[type] || icons.spend;
};

const getTransactionColor = (type) => {
  const colors = {
    earn: 'bg-green-100',
    spend: 'bg-red-100',
    transfer: 'bg-blue-100',
    convert: 'bg-orange-100',
  };
  return colors[type] || 'bg-slate-100';
};

export default function TokenHistoryPanel({ transactions = [] }) {
  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
        <p className="text-slate-500">Aucune transaction pour le moment</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Historique des transactions</h3>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="flex items-center justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1">
              <div className={`w-10 h-10 rounded-full ${getTransactionColor(tx.transaction_type)} flex items-center justify-center`}>
                {getTransactionIcon(tx.transaction_type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 capitalize text-sm">
                  {tx.transaction_type === 'earn' && 'Tokens gagnés'}
                  {tx.transaction_type === 'spend' && 'Tokens dépensés'}
                  {tx.transaction_type === 'transfer' && 'Transfert'}
                  {tx.transaction_type === 'convert' && 'Conversion FCFA'}
                  {tx.transaction_type === 'refund' && 'Remboursement'}
                </p>
                <p className="text-xs text-slate-500">{tx.description}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(tx.created_date).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0 ml-2">
              <p className={`font-bold text-sm ${
                tx.transaction_type === 'earn' ? 'text-green-600' : 'text-red-600'
              }`}>
                {tx.transaction_type === 'earn' ? '+' : '-'}{tx.amount}
              </p>
              <p className="text-xs text-slate-500">Solde: {tx.balance_after}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}