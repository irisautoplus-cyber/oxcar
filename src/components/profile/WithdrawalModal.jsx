import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BANKS = [
  'BMCE',
  'Banque Atlantique',
  'BOA',
  'BNI',
  'Société Générale',
  'Ecobank',
  'Autre'
];

const WITHDRAWAL_FEE = 0.01; // 1%

export default function WithdrawalModal({ user, availableBalance, onClose }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    amount: '',
    bank_name: '',
    bank_account: '',
    account_holder: user?.full_name || '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const queryClient = useQueryClient();

  const amount = parseFloat(form.amount) || 0;
  const fee = Math.round(amount * WITHDRAWAL_FEE);
  const netAmount = amount - fee;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!form.amount || amount <= 0) {
      setError('Montant invalide');
      return;
    }
    if (amount < 5000) {
      setError('Montant minimum : 5,000 FCFA');
      return;
    }
    if (amount > availableBalance) {
      setError('Solde insuffisant');
      return;
    }
    if (!form.bank_name || !form.bank_account) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    try {
      // Create withdrawal request
      const request = await base44.entities.WithdrawalRequest.create({
        user_email: user.email,
        amount,
        bank_name: form.bank_name,
        bank_account: form.bank_account,
        account_holder: form.account_holder,
        status: 'pending',
        requested_date: new Date().toISOString(),
      });

      // Update earnings - deduct from available balance
      const earnings = await base44.entities.UserEarnings.filter({ user_email: user.email }).then(e => e?.[0]);
      if (earnings) {
        await base44.entities.UserEarnings.update(earnings.id, {
          available_balance: earnings.available_balance - amount,
          total_withdrawn: (earnings.total_withdrawn || 0) + amount,
        });
      }

      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['earnings', user.email] });
      
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError('Erreur lors de la création de la demande');
      console.error(err);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">✓</span>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Retrait demandé !</h2>
          <p className="text-slate-600 mb-6 text-sm">
            Votre demande de {amount.toLocaleString('fr-FR')} FCFA a été créée avec succès. Vous recevrez les fonds dans 2-5 jours.
          </p>
          <Button onClick={onClose} className="w-full bg-green-500 hover:bg-green-600">
            Fermer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Demander un retrait</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Balance Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-700 mb-1">Solde disponible</p>
            <p className="text-2xl font-black text-blue-600">
              {availableBalance.toLocaleString('fr-FR')} FCFA
            </p>
          </div>

          {/* Amount */}
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Montant à retirer *</label>
            <div className="relative">
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="Ex: 50000"
                min="5000"
                max={availableBalance}
                step="1000"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-green-400 pr-12"
                required
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">FCFA</span>
            </div>
          </div>

          {/* Fee Preview */}
          {amount > 0 && (
            <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Montant demandé</span>
                <span className="font-semibold">{amount.toLocaleString('fr-FR')} FCFA</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Frais (1%)</span>
                <span className="font-semibold">-{fee.toLocaleString('fr-FR')} FCFA</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-slate-800 font-bold">
                <span>Vous recevrez</span>
                <span className="text-green-600">{netAmount.toLocaleString('fr-FR')} FCFA</span>
              </div>
            </div>
          )}

          {/* Bank Name */}
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Banque *</label>
            <select
              name="bank_name"
              value={form.bank_name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-green-400"
              required
            >
              <option value="">Sélectionner une banque</option>
              {BANKS.map(bank => (
                <option key={bank} value={bank}>{bank}</option>
              ))}
            </select>
          </div>

          {/* Account Holder */}
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Titulaire du compte *</label>
            <input
              type="text"
              name="account_holder"
              value={form.account_holder}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-green-400"
              required
            />
          </div>

          {/* Bank Account */}
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Numéro de compte *</label>
            <input
              type="text"
              name="bank_account"
              value={form.bank_account}
              onChange={handleChange}
              placeholder="Ex: CI0123456789"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-green-400"
              required
            />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Info */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-700">
            <p className="font-semibold mb-1">⚠️ Important</p>
            <p>Vérifiez bien vos données bancaires. Une fois envoyés, les fonds ne peuvent pas être remboursés.</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !form.amount || amount <= 0}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 disabled:opacity-50 rounded-lg font-semibold text-white transition-colors">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Traitement...</>
              ) : (
                'Confirmer le retrait'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}