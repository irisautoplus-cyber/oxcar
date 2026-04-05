import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { buyerId, sellerId } = await req.json();

    // Récupérer les profils
    const buyers = await base44.asServiceRole.entities.User.filter({ id: buyerId });
    const sellers = await base44.asServiceRole.entities.User.filter({ id: sellerId });

    const buyer = buyers?.[0];
    const seller = sellers?.[0];

    const prompt = `Analysez la compatibilité entre cet acheteur et ce vendeur pour un potentiel succès commercial.

Acheteur:
- Email: ${buyer?.email}
- Rôle: ${buyer?.role}

Vendeur:
- Email: ${seller?.email}
- Rôle: ${seller?.role}

Donnez un score de compatibilité (0-100), les points forts et recommandations pour optimiser cette relation commerciale.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          compatibility_score: { type: "number" },
          strengths: { type: "array", items: { type: "string" } },
          recommendations: { type: "array", items: { type: "string" } },
          success_likelihood: { type: "string" }
        }
      }
    });

    return Response.json({ success: true, data: response });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});