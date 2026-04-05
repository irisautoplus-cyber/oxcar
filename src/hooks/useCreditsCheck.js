import { useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

const ACTION_COSTS = {
  contact_vendor: 2,
  publish_product: 100,
  publish_service: 100,
  publish_opportunity: 150,
  publish_flash_sale: 100,
};

export function useCreditsCheck() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getWallet = useCallback(async (userEmail) => {
    const wallets = await base44.entities.Wallet.filter({ user_email: userEmail });
    return wallets?.[0];
  }, []);

  const checkAndDeductCredits = useCallback(async (actionType, userEmail) => {
    setLoading(true);
    setError(null);
    try {
      const wallet = await getWallet(userEmail);
      const cost = ACTION_COSTS[actionType];

      if (!wallet) {
        setError('Portefeuille non trouvé');
        return { success: false, wallet: null, cost };
      }

      if (wallet.balance < cost) {
        setError(`Crédits insuffisants. Vous avez ${Math.floor(wallet.balance)}, il en faut ${cost}`);
        return { success: false, wallet, cost };
      }

      // Deduct credits
      const newBalance = wallet.balance - cost;
      await base44.entities.Wallet.update(wallet.id, {
        balance: newBalance,
        total_spent: wallet.total_spent + cost,
      });

      return { success: true, wallet: { ...wallet, balance: newBalance }, cost };
    } catch (err) {
      setError(err.message);
      return { success: false, wallet: null, cost: 0 };
    } finally {
      setLoading(false);
    }
  }, [getWallet]);

  const getCost = (actionType) => ACTION_COSTS[actionType] || 0;

  return { checkAndDeductCredits, getWallet, getCost, loading, error, setError };
}