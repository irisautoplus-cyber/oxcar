import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user_email } = await req.json();

    // Vérifier si l'utilisateur est bloqué
    const blockedUsers = await base44.asServiceRole.entities.BlockedUser.filter({
      user_email: user_email
    });

    if (blockedUsers.length === 0) {
      return Response.json({ is_blocked: false });
    }

    const blocked = blockedUsers[0];

    // Vérifier si le blocage est expiré (temporaire)
    if (!blocked.is_permanent && blocked.unblock_date) {
      const now = new Date();
      const unblockDate = new Date(blocked.unblock_date);

      if (now > unblockDate) {
        // Débloquer automatiquement
        await base44.asServiceRole.entities.BlockedUser.delete(blocked.id);
        return Response.json({ is_blocked: false });
      }
    }

    return Response.json({
      is_blocked: true,
      reason: blocked.reason,
      is_permanent: blocked.is_permanent,
      unblock_date: blocked.unblock_date,
      violation_count: blocked.violation_count
    });
  } catch (error) {
    console.error('Check blocked error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});