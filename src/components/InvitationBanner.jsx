import { ArrowRight, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function InvitationBanner({ user }) {
  if (user) return null;

  const handleSignUp = () => {
    base44.auth.redirectToLogin();
  };

  return (
    <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 rounded-2xl p-6 md:p-8 text-white mb-6 shadow-lg">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold mb-1">Rejoignez OXCAR</h2>
            <p className="text-orange-100 text-sm md:text-base">
              Créez un compte pour publier des produits, services, opportunités et accéder à toutes les fonctionnalités
            </p>
            <ul className="text-xs md:text-sm text-orange-100 mt-2 space-y-1">
              <li>✓ Publier gratuitement vos annonces</li>
              <li>✓ Contacter directement les vendeurs</li>
              <li>✓ Gérer vos transactions</li>
            </ul>
          </div>
        </div>
        <Button
          onClick={handleSignUp}
          className="bg-white text-orange-600 hover:bg-orange-50 font-bold gap-2 shrink-0 whitespace-nowrap"
        >
          S'inscrire gratuitement
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}