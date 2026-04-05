import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { AlertCircle, CheckCircle, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function KYCGate({ userEmail, children, onVerified }) {
  const [kycStatus, setKycStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkKYC = async () => {
      if (!userEmail) return;
      try {
        const result = await base44.entities.UserKYC.filter({ user_email: userEmail });
        setKycStatus(result?.[0] || null);
      } catch (error) {
        console.error('KYC check error:', error);
      }
      setLoading(false);
    };
    checkKYC();
  }, [userEmail]);

  if (loading) {
    return <div className="text-center text-slate-500">Vérification...</div>;
  }

  if (!kycStatus || kycStatus.status !== 'verified') {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-amber-800 mb-1">Vérification KYC requise</p>
          <p className="text-sm text-amber-700 mb-3">Vous devez compléter votre vérification d'identité pour publier.</p>
          <Button 
            onClick={() => alert('Formulaire KYC en développement')}
            size="sm"
            className="bg-amber-600 hover:bg-amber-700"
          >
            Vérifier mon identité
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2 mb-4">
        <CheckCircle className="w-4 h-4 text-green-600" />
        <p className="text-sm text-green-700 font-medium">Vérification KYC validée</p>
      </div>
      {children}
    </>
  );
}