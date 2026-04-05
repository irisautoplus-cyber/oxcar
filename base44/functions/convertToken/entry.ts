import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { token_type, amount } = await req.json();

    if (!token_type || !amount || amount <= 0) {
      return Response.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    // Récupérer le type de token pour connaître le taux de change
    const tokenTypeEntity = await base44.entities.TokenType.filter({
      name: token_type,
    });

    if (!tokenTypeEntity[0]) {
      return Response.json({ error: 'Token type not found' }, { status: 404 });
    }

    const exchangeRate = tokenTypeEntity[0].exchange_rate;

    // Récupérer le solde de l'utilisateur
    const userBalance = await base44.entities.UserTokenBalance.filter({
      user_email: user.email,
      token_type: token_type,
    });

    if (!userBalance[0] || userBalance[0].balance < amount) {
      return Response.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    // Calculer le montant FCFA
    const fcfaAmount = amount * exchangeRate;

    // Mettre à jour le solde
    const newBalance = userBalance[0].balance - amount;
    await base44.entities.UserTokenBalance.update(userBalance[0].id, {
      balance: newBalance,
      total_spent: (userBalance[0].total_spent || 0) + amount,
      last_updated: new Date().toISOString(),
    });

    // Créer transaction
    await base44.entities.TokenTransaction.create({
      user_email: user.email,
      token_type: token_type,
      transaction_type: 'convert',
      amount: amount,
      description: `Conversion en FCFA: ${fcfaAmount} FCFA`,
      balance_after: newBalance,
      status: 'completed',
      metadata: {
        fcfa_amount: fcfaAmount,
        exchange_rate: exchangeRate,
      },
    });

    // Mettre à jour le portefeuille (Wallet entity) - ajouter les FCFA
    const wallet = await base44.entities.Wallet.filter({
      user_email: user.email,
    });

    if (wallet[0]) {
      await base44.entities.Wallet.update(wallet[0].id, {
        balance: (wallet[0].balance || 0) + fcfaAmount,
        total_earned: (wallet[0].total_earned || 0) + fcfaAmount,
      });
    }

    return Response.json({
      success: true,
      message: 'Conversion successful',
      fcfa_amount: fcfaAmount,
    });
  } catch (error) {
    console.error('Conversion error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});