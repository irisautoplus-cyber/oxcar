import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Appel à l'IA pour détecter les opportunités via une recherche web
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un expert en détection d'opportunités commerciales. Effectue une recherche web pour trouver les 5 meilleures opportunités commerciales actuelles dans les catégories suivantes:
      - Achat groupé
      - Partenariat
      - Franchise
      - Investissement
      - Emploi
      
      Focus sur:
      - Côte d'Ivoire (priorité)
      - Afrique de l'Ouest (secondaire)
      - Opportunités mondiales pertinentes pour les entreprises africaines
      
      Pour chaque opportunité trouvée, fournis:
      1. Titre
      2. Description détaillée
      3. Type (achat_groupé, partenariat, franchise, investissement, emploi, autre)
      4. Localisation
      5. Budget/investissement requis (si applicable)
      6. Contact si disponible
      7. Date limite si applicable
      8. Urgence (oui/non)
      
      Sois exhaustif et cherche dans:
      - Google News et actualités commerciales
      - LinkedIn Pulse et posts
      - Facebook pages d'entreprises et groupes
      - Portails gouvernementaux
      - Sites spécialisés (tender boards, job sites)
      - Blogs d'entrepreneuriat
      
      Format: JSON array d'objets avec les champs: title, description, type, location, budget, contact_name, contact_email, deadline, is_urgent`,
      add_context_from_internet: true,
      response_json_schema: {
        type: 'object',
        properties: {
          opportunities: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                type: { type: 'string' },
                location: { type: 'string' },
                budget: { type: 'number' },
                contact_name: { type: 'string' },
                contact_email: { type: 'string' },
                deadline: { type: 'string' },
                is_urgent: { type: 'boolean' }
              }
            }
          }
        }
      },
      model: 'gemini_3_pro'
    });

    const opportunities = response.opportunities || [];
    let created = 0;
    let errors = 0;

    for (const opp of opportunities) {
      try {
        await base44.asServiceRole.entities.Opportunity.create({
          title: opp.title,
          description: opp.description,
          type: opp.type || 'autre',
          location: opp.location,
          budget: opp.budget,
          contact_name: opp.contact_name,
          contact_email: opp.contact_email,
          deadline: opp.deadline,
          is_urgent: opp.is_urgent || false
        });
        created++;
      } catch (err) {
        console.error('Erreur création opportunité:', err);
        errors++;
      }
    }

    return Response.json({
      success: true,
      created,
      errors,
      timestamp: new Date().toISOString(),
      total_found: opportunities.length
    });
  } catch (error) {
    console.error('Erreur scouting IA:', error);
    return Response.json({ 
      error: error.message,
      success: false 
    }, { status: 500 });
  }
});