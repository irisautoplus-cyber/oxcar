import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { productName, category, condition, specifications, location } = await req.json();

    const prompt = `Estimez le prix de marché optimal pour ce produit en Afrique de l'Ouest.

Produit: ${productName}
Catégorie: ${category}
État: ${condition}
Spécifications: ${specifications}
Localisation: ${location}

Fournissez:
1. Prix minimum recommandé
2. Prix optimal (sweet spot)
3. Prix maximum acceptable
4. Facteurs influençant le prix
5. Stratégie de positionnement compétitif

Basez-vous sur le marché africain actuel.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: true,
      response_json_schema: {
        type: "object",
        properties: {
          min_price: { type: "number" },
          optimal_price: { type: "number" },
          max_price: { type: "number" },
          market_factors: { type: "array", items: { type: "string" } },
          positioning_strategy: { type: "string" }
        }
      }
    });

    return Response.json({ success: true, data: response });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});