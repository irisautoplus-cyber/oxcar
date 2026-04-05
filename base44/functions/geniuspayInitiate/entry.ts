import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount, description, type, reference, subscription_id } = await req.json();

    if (!amount || !description || !type) {
      return Response.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const merchantId = Deno.env.get('GENIUSPAY_MERCHANT_ID');
    const apiKey = Deno.env.get('GENIUSPAY_API_KEY');
    const appId = Deno.env.get('BASE44_APP_ID');

    if (!merchantId || !apiKey) {
      console.error('Missing GeniusPay credentials');
      return Response.json({ error: 'Payment service not configured' }, { status: 500 });
    }

    // Créer l'URL de callback
    const callbackUrl = `${req.headers.get('origin') || 'https://oxcar.app'}/api/geniuspay-webhook`;

    // Préserver les données de la transaction pour le webhook
    const transactionData = {
      user_email: user.email,
      type: type, // 'topup' | 'subscription' | 'product_payment'
      amount: amount,
      description: description,
      subscription_id: subscription_id,
      timestamp: new Date().toISOString(),
    };

    // Créer la session GeniusPay
    const geniuspayResponse = await fetch('https://api.geniuspay.com/v1/checkout/session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: Math.round(amount * 100), // en centimes
        currency: 'XOF',
        description: description,
        reference: reference || `${type}-${user.email}-${Date.now()}`,
        customer: {
          email: user.email,
          phone: user.phone || '',
          name: user.full_name || '',
        },
        payment_methods: ['mobile_money', 'card'],
        callback_url: callbackUrl,
        return_url: `${req.headers.get('origin') || 'https://oxcar.app'}/`,
        metadata: {
          base44_app_id: appId,
          transaction_type: type,
          user_email: user.email,
          ...transactionData,
        },
      }),
    });

    if (!geniuspayResponse.ok) {
      const error = await geniuspayResponse.json();
      console.error('GeniusPay API error:', error);
      return Response.json({ error: 'Payment initialization failed' }, { status: 400 });
    }

    const session = await geniuspayResponse.json();

    return Response.json({
      success: true,
      checkout_url: session.checkout_url,
      session_id: session.session_id,
    });
  } catch (error) {
    console.error('Initiate payment error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});