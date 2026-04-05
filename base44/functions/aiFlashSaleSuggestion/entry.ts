import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { count = 5, strategy = 'trending' } = await req.json();

    // Appel à l'IA pour suggérer des ventes flash
    const prompt = `Tu es un expert en marketing e-commerce. Suggère ${count} ventes flash attrayantes basées sur la stratégie: ${strategy}.
    
Les stratégies possibles:
- trending: Produits populaires avec réduction attractive (15-30%)
- seasonal: Produits saisonniers (printemps, été, hiver)
- inventory: Produits pour liquider le stock (jusqu'à 50% de réduction)
- flash_hours: Ventes courtes (3-6 heures) très agressives (30-60% de réduction)

Pour chaque suggestion, retourne un JSON avec:
- product_name: Nom du produit
- description: Description courte attractive
- original_price: Prix avant réduction (500-50000 FCFA)
- sale_price: Prix après réduction
- discount_percent: % de réduction
- category: Catégorie (électronique, mode, alimentation, maison, beauté, sport, autre)
- reason: Pourquoi cette vente flash maintenant?
- suggested_by: Le type (ai_trending, ai_seasonal, ai_inventory, ou ai_flash_hours)
- confidence_score: Confiance IA (0-100)
- duration_hours: Durée suggérée
- expected_impact: Impact attendu (Très élevé/Élevé/Modéré)
- ai_notes: Notes additionnelles

Retourne un tableau JSON valide uniquement, sans texte supplémentaire.`;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: false,
      response_json_schema: {
        type: "object",
        properties: {
          suggestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                product_name: { type: "string" },
                description: { type: "string" },
                original_price: { type: "number" },
                sale_price: { type: "number" },
                discount_percent: { type: "number" },
                category: { type: "string" },
                reason: { type: "string" },
                suggested_by: { type: "string" },
                confidence_score: { type: "number" },
                duration_hours: { type: "number" },
                expected_impact: { type: "string" },
                ai_notes: { type: "string" }
              }
            }
          }
        }
      }
    });

    // Créer les suggestions en base de données
    const suggestions = aiResponse.suggestions || [];
    let created = 0;
    let errors = 0;

    for (const suggestion of suggestions) {
      try {
        await base44.asServiceRole.entities.FlashSaleSuggestion.create({
          ...suggestion,
          status: 'pending',
          confidence_score: Math.min(100, Math.max(0, suggestion.confidence_score || 75))
        });
        created++;
      } catch (err) {
        console.error('Erreur création suggestion:', err);
        errors++;
      }
    }

    return Response.json({
      success: true,
      created,
      errors,
      strategy,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Suggestion error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});