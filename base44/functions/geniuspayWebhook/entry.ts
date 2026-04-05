import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';
import { createHmac } from 'node:crypto';

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const signature = req.headers.get('x-geniuspay-signature');
    const webhookSecret = Deno.env.get('GENIUSPAY_WEBHOOK_SECRET');

    if (!signature || !webhookSecret) {
      console.error('Missing webhook signature or secret');
      return Response.json({ error: 'Invalid webhook' }, { status: 401 });
    }

    const body = await req.text();

    // Vérifier la signature
    const expectedSignature = createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      console.error('Invalid webhook signature');
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);
    const base44 = createClientFromRequest(req);

    // Traiter les différents types de paiements
    if (event.type === 'payment.success') {
      const metadata = event.data.metadata || {};
      const userEmail = metadata.user_email || event.data.customer?.email;
      const transactionType = metadata.transaction_type;

      switch (transactionType) {
        case 'topup': {
          // Recharger le wallet de crédits
          const wallet = await base44.entities.Wallet.filter({ user_email: userEmail });
          const amount = event.data.amount / 100; // convertir centimes en FCFA

          if (wallet[0]) {
            await base44.entities.Wallet.update(wallet[0].id, {
              balance: (wallet[0].balance || 0) + amount,
              total_earned: (wallet[0].total_earned || 0) + amount,
              last_topup: new Date().toISOString(),
            });
          } else {
            await base44.entities.Wallet.create({
              user_email: userEmail,
              balance: amount,
              total_earned: amount,
              total_spent: 0,
              last_topup: new Date().toISOString(),
            });
          }

          // Enregistrer la transaction
          await base44.entities.TokenTransaction.create({
            user_email: userEmail,
            token_type: 'loyalty_points',
            transaction_type: 'earn',
            amount: amount * 0.05, // 5% de bonus en points de fidélité
            description: `Recharge wallet: ${amount} FCFA`,
            balance_after: (wallet[0]?.balance || 0) + amount,
            status: 'completed',
            metadata: {
              geniuspay_reference: event.data.reference,
            },
          });
          break;
        }

        case 'subscription': {
          // Activer/renouveler l'abonnement
          const subscriptionId = metadata.subscription_id;
          const amount = event.data.amount / 100;

          const subscription = await base44.entities.UserSubscription.filter({
            user_email: userEmail,
          });

          const now = new Date();
          const endDate = new Date(now);
          endDate.setMonth(endDate.getMonth() + 1); // 1 mois par défaut

          if (subscription[0]) {
            await base44.entities.UserSubscription.update(subscription[0].id, {
              tokens_balance: (subscription[0].tokens_balance || 0) + 1000, // ajouter tokens
              start_date: now.toISOString(),
              end_date: endDate.toISOString(),
              status: 'active',
              auto_renew: true,
            });
          }

          // Log transaction
          await base44.entities.TokenTransaction.create({
            user_email: userEmail,
            token_type: 'vendor_token',
            transaction_type: 'earn',
            amount: 1000,
            description: `Abonnement activé/renouvelé`,
            balance_after: 1000,
            status: 'completed',
            metadata: {
              geniuspay_reference: event.data.reference,
              subscription_id: subscriptionId,
            },
          });
          break;
        }

        case 'product_payment': {
          // Marquer la commande comme payée
          const orderId = metadata.order_id;
          const amount = event.data.amount / 100;

          // À implémenter selon votre système de commandes
          console.log(`Order ${orderId} paid: ${amount} FCFA`);
          break;
        }
      }

      console.log(`Payment successful: ${event.data.reference}`);
      return Response.json({ success: true });
    }

    if (event.type === 'payment.failed') {
      console.log(`Payment failed: ${event.data.reference}`);
      return Response.json({ success: true });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});