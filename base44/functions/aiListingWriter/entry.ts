import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { productName, category, price, description } = await req.json();

    const prompt = `Rédigez une annonce commerciale attractive et professionnelle pour:

Produit: ${productName}
Catégorie: ${category}
Prix: ${price} FCFA
Description: ${description}

Générez:
1. Un titre accrocheur (max 100 caractères)
2. Une description détaillée et persuasive (max 500 caractères)
3. 5 points clés de vente
4. Conseils pour augmenter les conversions

Rendez-la urgente, convaincante et adaptée au marché africain.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          key_points: { type: "array", items: { type: "string" } },
          conversion_tips: { type: "array", items: { type: "string" } }
        }
      }
    });

    return Response.json({ success: true, data: response });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});