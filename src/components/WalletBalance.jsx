import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Coins, Star } from 'lucide-react';

export default function WalletBalance() {
  const [balance, setBalance] = useState(0);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const user = await base44.auth.me();
        if (user) {
          const [wallets, tokens] = await Promise.all([
            base44.entities.Wallet.filter({ user_email: user.email }),
            base44.entities.UserTokenBalance.filter({ user_email: user.email, token_type: 'loyalty_points' })
          ]);
          setBalance(wallets.length > 0 ? wallets[0].balance : 0);
          setPoints(tokens.length > 0 ? tokens[0].balance : 0);
        }
      } catch (err) {
        console.error('Erreur chargement wallet:', err);
      }
      setLoading(false);
    };

    fetchBalance();

    const unsubscribeWallet = base44.entities.Wallet.subscribe((event) => {
      if (event.type === 'update') setBalance(event.data.balance);
    });
    const unsubscribeTokens = base44.entities.UserTokenBalance.subscribe((event) => {
      if (event.type === 'update' && event.data.token_type === 'loyalty_points') setPoints(event.data.balance);
    });

    return () => { unsubscribeWallet(); unsubscribeTokens(); };
  }, []);

  if (loading) return null;

  return (
    <a href="/wallet" className="flex items-center gap-3 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 hover:bg-orange-100 transition-colors cursor-pointer">
      <div className="flex items-center gap-1.5">
        <Coins className="w-4 h-4 text-orange-500" />
        <span className="text-sm font-semibold text-orange-700">{Math.floor(balance)} crédits</span>
      </div>
      <div className="w-px h-4 bg-orange-200" />
      <div className="flex items-center gap-1.5">
        <Star className="w-4 h-4 text-yellow-500" />
        <span className="text-sm font-semibold text-yellow-700">{Math.floor(points)} pts</span>
      </div>
    </a>
  );
}