import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subscriptionId, amount } = await req.json();

    if (!subscriptionId || !amount) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (amount < 1000) {
      return Response.json({ error: 'Amount too small' }, { status: 400 });
    }

    const merchantId = Deno.env.get('GENIUSPAY_MERCHANT_ID');
    const apiKey = Deno.env.get('GENIUSPAY_API_KEY');

    if (!merchantId || !apiKey) {
      return Response.json({ error: 'GeniusPay not configured' }, { status: 500 });
    }

    const transactionId = `sub-${subscriptionId}-${user.email}-${Date.now()}`;
    const callbackUrl = `${Deno.env.get('BASE44_APP_URL') || 'http://localhost:5173'}/api/geniuspay-webhook`;

    const payload = {
      merchant_id: merchantId,
      amount: amount,
      currency: 'XOF',
      transaction_id: transactionId,
      description: `Abonnement OXCAR - ${subscriptionId}`,
      customer_email: user.email,
      customer_name: user.full_name,
      callback_url: callbackUrl,
      metadata: {
        user_email: user.email,
        subscription_id: subscriptionId,
        type: 'subscription',
      },
    };

    const response = await fetch('https://api.geniuspay.com/v1/payment/initiate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('GeniusPay error:', data);
      return Response.json({ error: data.message || 'Payment initiation failed' }, { status: response.status });
    }

    return Response.json({
      payment_url: data.payment_url,
      transaction_id: transactionId,
    });
  } catch (error) {
    console.error('Subscription payment error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});