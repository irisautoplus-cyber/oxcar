import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ArrowRightLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function TokenConversionPanel({ tokenType, balance, exchangeRate, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConvert = async () => {
    if (!amount || parseFloat(amount) <= 0 || parseFloat(amount) > balance) {
      alert('Montant invalide');
      return;
    }

    setLoading(true);
    try {
      const response = await base44.functions.invoke('convertToken', {
        token_type: tokenType,
        amount: parseFloat(amount),
      });

      if (response.data?.success) {
        setAmount('');
        onSuccess();
      } else {
        alert(response.data?.message || 'Erreur lors de la conversion');
      }
    } catch (err) {
      alert(err.message);
    }
    setLoading(false);
  };

  const fcfaAmount = parseFloat(amount || 0) * exchangeRate;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <ArrowRightLeft className="w-5 h-5 text-orange-500" />
        Convertir en FCFA
      </h3>

      <div className="space-y-4">
        {/* Taux de change */}
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-600 mb-1">Taux de change</p>
          <p className="text-sm font-bold text-slate-800">1 token = {exchangeRate} FCFA</p>
        </div>

        {/* Input tokens */}
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            Montant en tokens
          </label>
          <div className="flex gap-2">
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              min="0"
              max={balance}
              step="1"
              disabled={loading}
            />
            <Button
              variant="outline"
              onClick={() => setAmount(balance.toString())}
              className="shrink-0"
              disabled={loading}
            >
              Max
            </Button>
          </div>
        </div>

        {/* Résultat */}
        {amount && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs text-green-600 mb-1">Vous recevrez</p>
            <p className="text-2xl font-bold text-green-700">{fcfaAmount.toLocaleString('fr-FR')} FCFA</p>
          </div>
        )}

        {/* Action */}
        <Button
          onClick={handleConvert}
          disabled={loading || !amount || parseFloat(amount) <= 0}
          className="w-full bg-orange-500 hover:bg-orange-600"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Conversion...
            </>
          ) : (
            'Convertir maintenant'
          )}
        </Button>
      </div>
    </div>
  );
}