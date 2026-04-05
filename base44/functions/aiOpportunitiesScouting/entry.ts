import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Vérifier que c'est un admin
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Utiliser l'IA pour rechercher des opportunités sur le web africain
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Recherche des opportunités commerciales actuelles en Afrique de l'Ouest (Côte d'Ivoire, Sénégal, Mali, Burkina Faso, Ghana, Nigeria, Cameroun).
      
Trouve les opportunités récentes (dernières 48h) dans ces catégories:
- Appels d'offres publics et privés
- Partenariats commerciaux
- Franchises disponibles
- Opportunités d'investissement
- Marchés gouvernementaux
- Tenders (appels d'offres)

Pour chaque opportunité trouvée, fournir:
{
  "title": "Titre de l'opportunité",
  "description": "Description détaillée (100-200 mots)",
  "type": "achat_groupé|partenariat|franchise|investissement|emploi|autre",
  "location": "Pays/Ville",
  "budget": "Montant estimé en USD ou devise locale",
  "deadline": "Date limite (YYYY-MM-DD)",
  "is_urgent": true/false,
  "source": "Source de l'information (site, journal, etc.)"
}

Retourner un JSON array avec max 10 opportunités`,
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
                budget: { type: "string" },
                deadline: { type: "string" },
                is_urgent: { type: "boolean" },
                source: { type: "string" }
              }
            }
          },
          count: { type: "number" },
          timestamp: { type: "string" }
        }
      }
    });

    const aiData = response.data;
    let createdCount = 0;
    let errorCount = 0;

    // Créer chaque opportunité trouvée dans la BD
    if (aiData.opportunities && Array.isArray(aiData.opportunities)) {
      for (const opp of aiData.opportunities) {
        try {
          const deadlineDate = opp.deadline ? new Date(opp.deadline).toISOString().split('T')[0] : null;
          
          await base44.asServiceRole.entities.Opportunity.create({
            title: opp.title,
            description: opp.description,
            type: opp.type || 'autre',
            location: opp.location,
            budget: opp.budget ? parseFloat(opp.budget.replace(/\D/g, '')) || null : null,
            deadline: deadlineDate,
            is_urgent: opp.is_urgent || false,
            contact_name: `IA Veille - ${opp.source || 'Web'}`,
            contact_email: 'ai-scouting@optimarket.app'
          });
          createdCount++;
        } catch (err) {
          console.error(`Erreur création opportunité "${opp.title}":`, err.message);
          errorCount++;
        }
      }
    }

    return Response.json({
      success: true,
      message: `Veille complétée: ${createdCount} opportunités créées, ${errorCount} erreurs`,
      created: createdCount,
      errors: errorCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI Scouting Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});