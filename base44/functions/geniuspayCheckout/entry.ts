import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount, description, reference } = await req.json();

    if (!amount || amount < 500) {
      return Response.json({ error: 'Montant minimum: 500 FCFA' }, { status: 400 });
    }

    const merchantId = Deno.env.get('GENIUSPAY_MERCHANT_ID');
    const apiKey = Deno.env.get('GENIUSPAY_API_KEY');

    if (!merchantId || !apiKey) {
      console.error('GeniusPay credentials missing');
      return Response.json({ error: 'Configuration GeniusPay manquante' }, { status: 500 });
    }

    // Create payment request to GeniusPay API
    const geniuspayResponse = await fetch('https://api.geniuspay.ci/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: Math.round(amount),
        currency: 'XOF',
        reference: reference || `oxcar-${Date.now()}`,
        description: description || 'OXCAR Wallet Top-up',
        customer_email: user.email,
        customer_phone: user.phone || '',
        callback_url: `${Deno.env.get('BASE44_APP_ID')}/geniuspay-callback`,
        return_url: `${Deno.env.get('BASE44_APP_ID')}/wallet`,
      }),
    });

    const paymentData = await geniuspayResponse.json();

    if (!geniuspayResponse.ok) {
      console.error('GeniusPay API error:', paymentData);
      return Response.json({ error: paymentData.message || 'Erreur GeniusPay' }, { status: 400 });
    }

    return Response.json({
      payment_id: paymentData.id,
      redirect_url: paymentData.redirect_url,
      reference: paymentData.reference,
    });
  } catch (error) {
    console.error('GeniusPay checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});