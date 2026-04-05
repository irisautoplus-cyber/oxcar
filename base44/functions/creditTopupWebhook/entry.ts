import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const sig = req.headers.get('stripe-signature');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    const body = await req.text();

    let event;
    if (webhookSecret) {
      event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
    } else {
      event = JSON.parse(body);
    }

    if (event.type !== 'checkout.session.completed') {
      return Response.json({ received: true });
    }

    const session = event.data.object;
    const meta = session.metadata || {};

    if (!meta.user_email || !meta.total_credits) {
      console.warn('[creditTopupWebhook] Métadonnées manquantes', meta);
      return Response.json({ received: true });
    }

    const userEmail = meta.user_email;
    const totalCredits = parseInt(meta.total_credits);
    const baseCredits = parseInt(meta.credits || '0');
    const bonusCredits = parseInt(meta.bonus_credits || '0');
    const priceFcfa = parseFloat(meta.price_fcfa || '0');
    const packName = meta.pack_name || 'Pack crédits';

    // Vérifier idempotence
    const sessionId = session.id;
    const existingTx = await base44.asServiceRole.entities.TokenTransaction.filter({
      user_email: userEmail,
      description: `Stripe:${sessionId}`
    });
    if (existingTx.length > 0) {
      console.log(`[creditTopupWebhook] Déjà traité: ${sessionId}`);
      return Response.json({ received: true });
    }

    // Récupérer ou créer le wallet
    let wallets = await base44.asServiceRole.entities.Wallet.filter({ user_email: userEmail });
    let wallet;
    if (wallets.length === 0) {
      wallet = await base44.asServiceRole.entities.Wallet.create({
        user_email: userEmail,
        balance: 0,
        total_earned: 0,
        total_spent: 0
      });
    } else {
      wallet = wallets[0];
    }

    const newBalance = (wallet.balance || 0) + totalCredits;

    // Crédit atomique
    await Promise.all([
      base44.asServiceRole.entities.Wallet.update(wallet.id, {
        balance: newBalance,
        total_earned: (wallet.total_earned || 0) + totalCredits,
        last_topup: new Date().toISOString()
      }),
      base44.asServiceRole.entities.TokenTransaction.create({
        user_email: userEmail,
        token_type: 'vendor_token',
        transaction_type: 'earn',
        amount: totalCredits,
        description: `Stripe:${sessionId}`,
        balance_after: newBalance,
        status: 'completed',
        metadata: {
          pack_name: packName,
          base_credits: baseCredits,
          bonus_credits: bonusCredits,
          price_fcfa: priceFcfa,
          stripe_session_id: sessionId
        }
      })
    ]);

    console.log(`[creditTopupWebhook] +${totalCredits} crédits pour ${userEmail} (${packName})`);
    return Response.json({ received: true, credited: totalCredits });

  } catch (error) {
    console.error('[creditTopupWebhook] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});