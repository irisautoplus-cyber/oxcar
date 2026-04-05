import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Zap, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import KYCVerificationModal from './KYCVerificationModal';

export default function AddOpportunityModal({ onClose, onSuccess }) {
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [kycStatus, setKycStatus] = useState(null);
  const [showKycModal, setShowKycModal] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        
        // Vérifier statut KYC
        const kycData = await base44.asServiceRole.entities.UserKYC.filter({
          user_email: currentUser.email
        }).then(results => results?.[0]);
        
        setKycStatus(kycData);
      } catch (err) {
        console.error('Erreur vérification utilisateur:', err);
      }
    };
    checkUser();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Vérifier KYC
    if (!kycStatus || kycStatus.status !== 'verified') {
      setShowKycModal(true);
      return;
    }

    if (!description.trim() || !location.trim() || !budget) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    try {
      const response = await base44.functions.invoke('generateOpportunityDetails', {
        description,
        location,
        budget: parseFloat(budget),
      });

      if (response.data?.opportunity_id) {
        onSuccess();
        onClose();
      } else {
        setError('Erreur lors de la création');
      }
    } catch (err) {
      setError('Erreur: ' + err.message);
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-800">Nouvelle opportunité</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
         {!kycStatus || kycStatus.status !== 'verified' ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-bold text-slate-800">Vérification d'identité requise</h3>
            <p className="text-sm text-slate-600">
              Vous devez vérifier votre identité (KYC) pour publier une opportunité.
            </p>
            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                type="button"
                onClick={() => setShowKycModal(true)}
                className="flex-1 bg-orange-500 hover:bg-orange-600"
              >
                Vérifier maintenant
              </Button>
            </div>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Description */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Description *
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez l'opportunité..."
              rows="4"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400 resize-none text-sm"
              disabled={loading}
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Localisation *
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex: Abidjan"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400 text-sm"
              disabled={loading}
            />
          </div>

          {/* Budget */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Budget (FCFA) *
            </label>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Ex: 500000"
              min="0"
              step="1000"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-orange-400 text-sm"
              disabled={loading}
            />
          </div>

          {/* KYC Status */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex gap-2 text-xs text-green-700">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Votre identité est vérifiée ✓</span>
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2 text-xs text-blue-700">
            <Zap className="w-4 h-4 shrink-0 mt-0.5" />
            <span>L'IA générera un titre et une catégorie automatiquement</span>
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
                  Création...
                </>
              ) : (
                'Créer'
              )}
            </Button>
          </div>
          </form>
          )}

          {showKycModal && user && (
          <KYCVerificationModal 
           user={user} 
           onClose={() => {
             setShowKycModal(false);
             // Rafraîchir le statut KYC
             base44.asServiceRole.entities.UserKYC.filter({
               user_email: user.email
             }).then(results => setKycStatus(results?.[0]));
           }} 
          />
          )}
          </div>
          </div>
          );
          }