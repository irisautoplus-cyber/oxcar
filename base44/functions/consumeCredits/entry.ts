import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { action_code, target_type, target_id, idempotency_key } = await req.json();

    if (!action_code || !idempotency_key) {
      return Response.json({ error: 'action_code et idempotency_key requis' }, { status: 400 });
    }

    // Vérifier idempotence (éviter doubles débits)
    const existing = await base44.asServiceRole.entities.ConsumableAction.filter({
      idempotency_key,
      status: 'completed'
    });
    if (existing.length > 0) {
      const wallets = await base44.asServiceRole.entities.Wallet.filter({ user_email: user.email });
      return Response.json({
        success: true,
        already_processed: true,
        debited_credits: existing[0].total_cost,
        remaining_balance: wallets[0]?.balance || 0
      });
    }

    // Récupérer le pricing de l'action
    const pricingList = await base44.asServiceRole.entities.ActionCost.filter({
      action_code,
      is_active: true
    });
    if (pricingList.length === 0) {
      return Response.json({ error: 'Action introuvable ou désactivée' }, { status: 404 });
    }
    const pricing = pricingList[0];
    const cost = pricing.cost_credits;

    // Récupérer le wallet
    const wallets = await base44.asServiceRole.entities.Wallet.filter({ user_email: user.email });
    if (wallets.length === 0) {
      return Response.json({ error: 'Wallet introuvable' }, { status: 404 });
    }
    const wallet = wallets[0];

    if (wallet.balance < cost) {
      return Response.json({
        error: 'Solde insuffisant',
        required: cost,
        balance: wallet.balance
      }, { status: 402 });
    }

    // Vérifier limite quotidienne
    if (pricing.max_per_day && pricing.max_per_day > 0) {
      const today = new Date().toISOString().split('T')[0];
      const todayActions = await base44.asServiceRole.entities.ConsumableAction.filter({
        user_email: user.email,
        action_code,
        status: 'completed'
      });
      const todayCount = todayActions.filter(a => a.created_date?.startsWith(today)).length;
      if (todayCount >= pricing.max_per_day) {
        return Response.json({ error: `Limite journalière atteinte (${pricing.max_per_day}/jour)` }, { status: 429 });
      }
    }

    const newBalance = wallet.balance - cost;

    // Débit atomique
    await Promise.all([
      base44.asServiceRole.entities.Wallet.update(wallet.id, {
        balance: newBalance,
        total_spent: (wallet.total_spent || 0) + cost
      }),
      base44.asServiceRole.entities.ConsumableAction.create({
        user_email: user.email,
        action_code,
        target_type: target_type || null,
        target_id: target_id || null,
        unit_cost: cost,
        total_cost: cost,
        idempotency_key,
        status: 'completed'
      }),
      base44.asServiceRole.entities.TokenTransaction.create({
        user_email: user.email,
        token_type: 'vendor_token',
        transaction_type: 'spend',
        amount: cost,
        description: `Action: ${pricing.label}`,
        balance_after: newBalance,
        status: 'completed'
      })
    ]);

    console.log(`[consumeCredits] ${user.email} -${cost} crédits pour ${action_code} → solde: ${newBalance}`);

    return Response.json({
      success: true,
      debited_credits: cost,
      remaining_balance: newBalance,
      action: pricing.label
    });

  } catch (error) {
    console.error('[consumeCredits] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});