import { base44 } from '@/api/base44Client';
import { LogIn, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LoginPromptModal({ isOpen, onClose, actionName = 'continuer' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center">
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-6 h-6 text-orange-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Inscription requise
          </h2>
          <p className="text-slate-600 mb-6">
            Pour {actionName}, veuillez vous inscrire ou vous connecter à votre compte.
          </p>

          <div className="space-y-3">
            <Button
              onClick={() => base44.auth.redirectToLogin()}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
            >
              S'inscrire / Se connecter
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full"
            >
              Continuer sans compte
            </Button>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Vous garderez accès à la navigation mais certaines actions nécessitent un compte.
          </p>
        </div>
      </div>
    </div>
  );
}