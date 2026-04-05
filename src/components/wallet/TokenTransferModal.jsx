import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Send, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function TokenTransferModal({ tokenType, balance, onClose, onSuccess }) {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!recipientEmail.trim() || !amount) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    if (parseFloat(amount) <= 0 || parseFloat(amount) > balance) {
      setError('Montant invalide ou solde insuffisant');
      return;
    }

    setLoading(true);
    try {
      const response = await base44.functions.invoke('transferToken', {
        token_type: tokenType,
        recipient_email: recipientEmail,
        amount: parseFloat(amount),
      });

      if (response.data?.success) {
        onSuccess();
        onClose();
      } else {
        setError(response.data?.message || 'Erreur lors du transfert');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Transférer des tokens</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Solde disponible */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-600 font-semibold mb-1">Solde disponible</p>
            <p className="text-2xl font-bold text-blue-700">{balance.toFixed(0)} tokens</p>
          </div>

          {/* Email du destinataire */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Email du destinataire
            </label>
            <Input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="destinataire@example.com"
              disabled={loading}
            />
          </div>

          {/* Montant */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Montant (tokens)
            </label>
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
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-500 hover:bg-orange-600"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  Envoi...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-1" />
                  Transférer
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}