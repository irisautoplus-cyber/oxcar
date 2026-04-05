import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Vérifier que l'utilisateur est admin
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Récupérer tous les leads
    const leads = await base44.asServiceRole.entities.Lead.list('-created_date', 1000);

    const results = {
      total: leads.length,
      invited: 0,
      failed: 0,
      errors: []
    };

    // Inviter chaque lead comme utilisateur
    for (const lead of leads) {
      try {
        await base44.users.inviteUser(lead.email, 'user');
        
        // Marquer le lead comme contacté
        await base44.asServiceRole.entities.Lead.update(lead.id, {
          is_contacted: true
        });

        results.invited++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          email: lead.email,
          message: error.message
        });
      }
    }

    return Response.json({
      success: true,
      message: `Conversion terminée: ${results.invited} utilisateurs invités, ${results.failed} erreurs`,
      results
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});