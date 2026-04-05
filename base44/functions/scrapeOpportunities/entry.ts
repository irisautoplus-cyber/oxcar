import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Allow scheduled calls (no user) or admin calls
    let isScheduled = false;
    try {
      const user = await base44.auth.me();
      if (user?.role !== 'admin') {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    } catch {
      // Called from automation scheduler (no user auth) — allow
      isScheduled = true;
    }

    const today = new Date().toLocaleDateString('fr-FR');

    // Use LLM with internet search to find real opportunities
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Tu es un agent de veille économique pour l'Afrique de l'Ouest, spécialisé en Côte d'Ivoire.
Recherche et génère 5 opportunités business RÉALISTES et ACTUELLES pour le marché ivoirien en date du ${today}.

Types d'opportunités : achat groupé, partenariat, franchise, investissement, emploi.
Secteurs : commerce, tech, agriculture, BTP, services, transport, alimentation, mode, beauté.

Pour chaque opportunité, génère des données réalistes et crédibles adaptées au marché local.

Réponds UNIQUEMENT avec un JSON valide :
{
  "opportunities": [
    {
      "title": "titre accrocheur en français",
      "description": "description détaillée et concrète (2-3 phrases) avec chiffres réalistes",
      "type": "achat_groupé|partenariat|franchise|investissement|emploi",
      "location": "ville en Côte d'Ivoire (ex: Abidjan, Bouaké, Yamoussoukro...)",
      "budget": 500000,
      "contact_name": "prénom nom africain réaliste",
      "contact_email": "email@exemple.ci",
      "deadline": "2026-04-15",
      "is_urgent": false
    }
  ]
}`,
      add_context_from_internet: true,
      response_json_schema: {
        type: "object",
        properties: {
          opportunities: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                type: { type: "string" },
                location: { type: "string" },
                budget: { type: "number" },
                contact_name: { type: "string" },
                contact_email: { type: "string" },
                deadline: { type: "string" },
                is_urgent: { type: "boolean" }
              }
            }
          }
        }
      }
    });

    const opportunities = result?.opportunities || [];

    if (!opportunities.length) {
      return Response.json({ error: 'No opportunities generated' }, { status: 500 });
    }

    // Publish each opportunity to the database
    const created = [];
    for (const opp of opportunities) {
      const record = await base44.asServiceRole.entities.Opportunity.create({
        title: opp.title,
        description: opp.description,
        type: opp.type || 'autre',
        location: opp.location,
        budget: opp.budget,
        contact_name: opp.contact_name,
        contact_email: opp.contact_email,
        deadline: opp.deadline,
        is_urgent: opp.is_urgent || false,
      });
      created.push(record);
    }

    console.log(`✅ ${created.length} opportunités publiées automatiquement`);
    return Response.json({ success: true, count: created.length, opportunities: created });

  } catch (error) {
    console.error('scrapeOpportunities error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});