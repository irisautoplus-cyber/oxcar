import { Coins, AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ACTION_NAMES = {
  contact_vendor: 'Contacter ce vendeur/prestataire',
  publish_product: 'Publier ce produit',
  publish_service: 'Publier ce service',
  publish_opportunity: 'Publier cette opportunité',
  publish_flash_sale: 'Créer cette vente flash',
};

export default function CreditsConfirmModal({
  actionType,
  cost,
  currentBalance,
  onConfirm,
  onCancel,
  loading,
  insufficient,
  deliveryInfo,
}) {
  const actionName = ACTION_NAMES[actionType] || 'Effectuer cette action';
  const totalCost = deliveryInfo ? cost + deliveryInfo.deliveryCost : cost;
  const totalInsufficient = currentBalance < totalCost;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden">
        {/* Header */}
        <div className={`p-6 ${totalInsufficient ? 'bg-red-50' : 'bg-blue-50'}`}>
          <div className="flex items-start justify-between mb-3">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${totalInsufficient ? 'bg-red-100' : 'bg-blue-100'}`}>
              <Coins className={`w-6 h-6 ${totalInsufficient ? 'text-red-600' : 'text-blue-600'}`} />
            </div>
            <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <h2 className={`text-lg font-bold ${totalInsufficient ? 'text-red-900' : 'text-blue-900'}`}>
            {totalInsufficient ? 'Crédits insuffisants' : 'Confirmer l\'action'}
          </h2>
          <p className={`text-sm mt-1 ${totalInsufficient ? 'text-red-700' : 'text-blue-700'}`}>
            {actionName}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between bg-slate-50 rounded-lg p-4">
            <span className="text-slate-600 font-medium">Coût de l'action</span>
            <span className="text-2xl font-bold text-orange-500">{cost}</span>
          </div>

          {deliveryInfo && (
            <>
              <div className="flex items-center justify-between bg-amber-50 rounded-lg p-4">
                <div>
                  <p className="text-slate-600 font-medium">Livraison</p>
                  <p className="text-xs text-slate-500">{deliveryInfo.distance} km</p>
                </div>
                <span className="text-2xl font-bold text-amber-600">{deliveryInfo.deliveryCost}</span>
              </div>

              <div className="flex items-center justify-between bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg p-4 border-2 border-orange-200">
                <span className="text-slate-700 font-bold">Total</span>
                <span className="text-3xl font-bold text-orange-600">{totalCost}</span>
              </div>
            </>
          )}

          <div className="flex items-center justify-between bg-slate-50 rounded-lg p-4">
            <span className="text-slate-600 font-medium">Votre solde</span>
            <span className={`text-2xl font-bold ${totalInsufficient ? 'text-red-600' : 'text-green-600'}`}>
              {Math.floor(currentBalance)}
            </span>
          </div>

          {totalInsufficient && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-sm text-red-700">
                <p className="font-semibold mb-1">Vous manquez {totalCost - currentBalance} crédit(s)</p>
                <p className="text-xs">Recharger votre portefeuille pour continuer</p>
              </div>
            </div>
          )}

          {!totalInsufficient && (
            <div className="text-sm text-slate-600 bg-blue-50 p-3 rounded-lg">
              Après cette action, il vous restera <span className="font-bold text-blue-700">{Math.floor(currentBalance - totalCost)}</span> crédits.
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <Button variant="outline" onClick={onCancel} className="flex-1">
            Annuler
          </Button>
          <Button
            onClick={onConfirm}
            disabled={totalInsufficient || loading}
            className={`flex-1 ${totalInsufficient ? 'bg-slate-300' : 'bg-orange-500 hover:bg-orange-600'}`}
          >
            {loading ? 'Traitement...' : totalInsufficient ? 'Crédits insuffisants' : 'Confirmer'}
          </Button>
        </div>
      </div>
    </div>
  );
}