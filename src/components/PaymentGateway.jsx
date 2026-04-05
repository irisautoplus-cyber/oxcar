import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { CreditCard, Smartphone, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentGateway({
  amount,
  description,
  type = 'topup', // 'topup' | 'subscription' | 'product_payment'
  subscriptionId,
  onSuccess,
  onCancel,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async (method) => {
    setError('');
    setLoading(true);

    try {
      // Vérifier si on est en iframe
      if (window.self !== window.top) {
        alert('Les paiements fonctionnent uniquement depuis l\'application publiée');
        setLoading(false);
        return;
      }

      const response = await base44.functions.invoke('geniuspayInitiate', {
        amount,
        description,
        type,
        subscription_id: subscriptionId,
      });

      if (response.data?.checkout_url) {
        // Rediriger vers GeniusPay
        window.location.href = response.data.checkout_url;
      } else {
        setError(response.data?.error || 'Erreur lors de l\'initialisation du paiement');
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {/* Mobile Money */}
        <Button
          onClick={() => handlePayment('mobile_money')}
          disabled={loading}
          className="flex flex-col items-center gap-2 h-auto py-4 bg-orange-500 hover:bg-orange-600"
        >
          <Smartphone className="w-5 h-5" />
          <span className="text-xs font-medium">Mobile Money</span>
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
        </Button>

        {/* Carte Bancaire */}
        <Button
          onClick={() => handlePayment('card')}
          disabled={loading}
          className="flex flex-col items-center gap-2 h-auto py-4 bg-blue-600 hover:bg-blue-700"
        >
          <CreditCard className="w-5 h-5" />
          <span className="text-xs font-medium">Carte Bancaire</span>
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
        </Button>
      </div>

      <Button
        variant="outline"
        onClick={onCancel}
        disabled={loading}
        className="w-full"
      >
        Annuler
      </Button>

      <p className="text-xs text-slate-500 text-center">
        Montant: <strong>{(amount ?? 0).toLocaleString('fr-FR')} FCFA</strong>
      </p>
    </div>
  );
}