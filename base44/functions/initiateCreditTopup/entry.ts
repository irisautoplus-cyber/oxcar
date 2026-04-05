import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { pack_id } = await req.json();
    if (!pack_id) return Response.json({ error: 'pack_id requis' }, { status: 400 });

    // Récupérer le pack
    const packs = await base44.asServiceRole.entities.CreditPack.filter({ is_active: true });
    const pack = packs.find(p => p.id === pack_id);
    if (!pack) return Response.json({ error: 'Pack introuvable' }, { status: 404 });

    const totalCredits = pack.credits + (pack.bonus_credits || 0);
    const amountCents = Math.round(pack.price_fcfa * 0.01695); // FCFA → EUR approximatif (1 EUR ≈ 655 FCFA)
    const minAmount = 50; // Stripe minimum 50 centimes

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: {
            name: `${pack.name} — ${totalCredits} crédits OXCAR`,
            description: pack.description || `${pack.credits} crédits + ${pack.bonus_credits || 0} bonus`
          },
          unit_amount: Math.max(minAmount, amountCents)
        },
        quantity: 1
      }],
      success_url: `${req.headers.get('origin') || 'https://app.base44.com'}/wallet?topup=success&credits=${totalCredits}`,
      cancel_url: `${req.headers.get('origin') || 'https://app.base44.com'}/wallet?topup=cancelled`,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        user_email: user.email,
        pack_id: pack.id,
        pack_name: pack.name,
        credits: String(pack.credits),
        bonus_credits: String(pack.bonus_credits || 0),
        total_credits: String(totalCredits),
        price_fcfa: String(pack.price_fcfa)
      }
    });

    console.log(`[initiateCreditTopup] Session créée pour ${user.email} - ${pack.name} - ${pack.price_fcfa} FCFA`);

    return Response.json({
      payment_url: session.url,
      session_id: session.id,
      pack_name: pack.name,
      total_credits: totalCredits,
      price_fcfa: pack.price_fcfa
    });

  } catch (error) {
    console.error('[initiateCreditTopup] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});