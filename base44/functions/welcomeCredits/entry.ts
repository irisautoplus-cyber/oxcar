import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const userEmail = body?.data?.email || body?.email;

    if (!userEmail) {
      return Response.json({ error: 'Email manquant' }, { status: 400 });
    }

    // Vérifier si le wallet existe déjà
    const existing = await base44.asServiceRole.entities.Wallet.filter({ user_email: userEmail });
    
    if (existing && existing.length > 0) {
      // Wallet existe déjà, ne pas redonner les crédits
      return Response.json({ message: 'Wallet déjà existant, pas de crédits supplémentaires' });
    }

    // Créer le wallet avec 20 crédits de bienvenue
    await base44.asServiceRole.entities.Wallet.create({
      user_email: userEmail,
      balance: 20,
      total_earned: 20,
      total_spent: 0,
    });

    // Enregistrer la transaction
    await base44.asServiceRole.entities.TokenTransaction.create({
      user_email: userEmail,
      token_type: 'loyalty_points',
      transaction_type: 'earn',
      amount: 20,
      description: '🎁 Bonus de bienvenue OXCAR',
      balance_after: 20,
      status: 'completed',
    });

    console.log(`✅ 20 crédits de bienvenue accordés à ${userEmail}`);
    return Response.json({ success: true, message: `20 crédits offerts à ${userEmail}` });
  } catch (error) {
    console.error('Erreur welcomeCredits:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});