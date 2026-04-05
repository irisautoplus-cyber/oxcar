import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { amount } = await req.json();
    if (!amount || amount < 500) return Response.json({ error: 'Montant minimum: 500 FCFA' }, { status: 400 });

    const amountInCents = Math.round(amount);

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: user.email,
      line_items: [{
        price_data: {
          currency: 'xof',
          product_data: { name: 'Recharge OXCAR Wallet' },
          unit_amount: amountInCents,
        },
        quantity: 1,
      }],
      success_url: `${req.headers.get('origin')}/wallet?success=true&amount=${amount}`,
      cancel_url: `${req.headers.get('origin')}/wallet`,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        user_email: user.email,
        type: 'wallet_topup',
        amount: amount.toString(),
      },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe topup error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});