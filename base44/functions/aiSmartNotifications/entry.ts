import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { userProfile, recentBrowsingHistory, purchaseHistory, preferences } = await req.json();

    const prompt = `Générez 5 notifications push intelligentes et hyper-personnalisées pour cet utilisateur:

Profil: ${userProfile}
Historique: ${recentBrowsingHistory}
Achats précédents: ${purchaseHistory}
Préférences: ${preferences}

Créez des notifications:
1. Urgentes mais non-intrusive
2. Personnalisées à ses intérêts
3. Avec CTA clairs
4. En français naturel
5. Maximisant l'engagement et conversions

Format: {titre, message, urgence, categorie, cta}`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          notifications: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                message: { type: "string" },
                urgency: { type: "string" },
                category: { type: "string" },
                cta: { type: "string" }
              }
            }
          }
        }
      }
    });

    return Response.json({ success: true, data: response });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});