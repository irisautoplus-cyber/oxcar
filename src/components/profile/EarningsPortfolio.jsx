import { useState } from 'react';
import { DollarSign, TrendingUp, Wallet, History, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import WithdrawalModal from './WithdrawalModal';

export default function EarningsPortfolio({ earnings, user }) {
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  if (!earnings) {
    return (
      <div className="text-center py-8 text-slate-500">
        <p>Aucune données de gains</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Available Balance */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <Wallet className="w-6 h-6" />
            <span className="text-green-100 text-sm font-semibold">Solde disponible</span>
          </div>
          <h2 className="text-4xl font-black mb-1">{earnings.available_balance?.toLocaleString('fr-FR')} FCFA</h2>
          <p className="text-green-100 text-sm">Prêt pour retrait</p>
        </div>

        {/* Total Earned */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-6 h-6" />
            <span className="text-blue-100 text-sm font-semibold">Total gagné</span>
          </div>
          <h2 className="text-4xl font-black mb-1">{earnings.total_earned?.toLocaleString('fr-FR')} FCFA</h2>
          <p className="text-blue-100 text-sm">{earnings.missions_completed || 0} missions complétées</p>
        </div>

        {/* Total Withdrawn */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <ArrowUpRight className="w-6 h-6" />
            <span className="text-purple-100 text-sm font-semibold">Total retiré</span>
          </div>
          <h2 className="text-4xl font-black mb-1">{earnings.total_withdrawn?.toLocaleString('fr-FR')} FCFA</h2>
          <p className="text-purple-100 text-sm">Depuis votre inscription</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h3 className="font-bold text-slate-800 mb-4">Actions rapides</h3>
        <Button
          onClick={() => setShowWithdrawModal(true)}
          disabled={earnings.available_balance <= 0}
          className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-semibold py-3">
          <DollarSign className="w-5 h-5 mr-2" />
          Demander un retrait ({earnings.available_balance?.toLocaleString('fr-FR')} FCFA)
        </Button>
      </div>

      {/* Earning Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-slate-600" /> Résumé des gains
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
            <span className="text-slate-600">Moyenne par mission</span>
            <span className="font-bold text-slate-800">
              {earnings.missions_completed > 0
                ? Math.round(earnings.total_earned / earnings.missions_completed).toLocaleString('fr-FR')
                : '0'} FCFA
            </span>
          </div>
          <div className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
            <span className="text-slate-600">Note moyenne</span>
            <span className="font-bold text-slate-800">
              {earnings.average_rating ? (
                <>
                  <span className="text-yellow-400">★</span> {earnings.average_rating.toFixed(1)}/5
                </>
              ) : (
                'Pas encore évaluée'
              )}
            </span>
          </div>
          <div className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
            <span className="text-slate-600">Missions complétées</span>
            <span className="font-bold text-slate-800">{earnings.missions_completed || 0}</span>
          </div>
          {earnings.last_earning_date && (
            <div className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
              <span className="text-slate-600">Dernier gain</span>
              <span className="font-bold text-slate-800">
                {new Date(earnings.last_earning_date).toLocaleDateString('fr-FR')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Withdrawal Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        <p className="font-semibold mb-2">ℹ️ À propos des retraits</p>
        <ul className="space-y-1 text-xs">
          <li>• Délai de traitement : 2-5 jours ouvrables</li>
          <li>• Frais de retrait : 1% du montant</li>
          <li>• Montant minimum : 5,000 FCFA</li>
          <li>• Les retraits sont versés sur votre compte bancaire</li>
        </ul>
      </div>

      {/* Withdrawal Modal */}
      {showWithdrawModal && (
        <WithdrawalModal
          user={user}
          availableBalance={earnings.available_balance}
          onClose={() => setShowWithdrawModal(false)}
        />
      )}
    </div>
  );
}