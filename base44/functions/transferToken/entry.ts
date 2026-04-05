import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { token_type, recipient_email, amount } = await req.json();

    if (!token_type || !recipient_email || !amount || amount <= 0) {
      return Response.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    // Récupérer le solde de l'expéditeur
    const senderBalance = await base44.entities.UserTokenBalance.filter({
      user_email: user.email,
      token_type: token_type,
    });

    if (!senderBalance[0] || senderBalance[0].balance < amount) {
      return Response.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    // Vérifier que le destinataire existe
    const recipientUser = await base44.entities.User.filter({
      email: recipient_email,
    });

    if (!recipientUser[0]) {
      return Response.json({ error: 'Recipient not found' }, { status: 404 });
    }

    // Mettre à jour le solde de l'expéditeur
    const newSenderBalance = senderBalance[0].balance - amount;
    await base44.entities.UserTokenBalance.update(senderBalance[0].id, {
      balance: newSenderBalance,
      total_spent: (senderBalance[0].total_spent || 0) + amount,
      last_updated: new Date().toISOString(),
    });

    // Créer transaction expéditeur
    await base44.entities.TokenTransaction.create({
      user_email: user.email,
      token_type: token_type,
      transaction_type: 'transfer',
      amount: amount,
      description: `Transfert à ${recipient_email}`,
      related_user: recipient_email,
      balance_after: newSenderBalance,
      status: 'completed',
    });

    // Mettre à jour le solde du destinataire
    const recipientBalance = await base44.entities.UserTokenBalance.filter({
      user_email: recipient_email,
      token_type: token_type,
    });

    if (recipientBalance[0]) {
      const newRecipientBalance = recipientBalance[0].balance + amount;
      await base44.entities.UserTokenBalance.update(recipientBalance[0].id, {
        balance: newRecipientBalance,
        total_earned: (recipientBalance[0].total_earned || 0) + amount,
        last_updated: new Date().toISOString(),
      });
    } else {
      // Créer nouveau bilan si n'existe pas
      await base44.entities.UserTokenBalance.create({
        user_email: recipient_email,
        token_type: token_type,
        balance: amount,
        total_earned: amount,
        last_updated: new Date().toISOString(),
      });
    }

    // Créer transaction destinataire
    await base44.entities.TokenTransaction.create({
      user_email: recipient_email,
      token_type: token_type,
      transaction_type: 'transfer',
      amount: amount,
      description: `Transfert reçu de ${user.full_name}`,
      related_user: user.email,
      balance_after: (recipientBalance[0]?.balance || 0) + amount,
      status: 'completed',
    });

    return Response.json({ success: true, message: 'Transfer successful' });
  } catch (error) {
    console.error('Transfer error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});