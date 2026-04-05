import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { userEmail, transactionAmount, productCategory, sellerHistory, buyerBehavior } = await req.json();

    const prompt = `Analysez ce profil de transaction pour détecter les risques de fraude.

Acheteur: ${userEmail}
Montant: ${transactionAmount} FCFA
Catégorie: ${productCategory}
Antécédents vendeur: ${sellerHistory}
Comportement acheteur: ${buyerBehavior}

Donnez:
1. Score de risque fraude (0-100)
2. Signaux d'alerte détectés
3. Niveau de confiance de la transaction
4. Actions recommandées

Soyez strict sur les signaux suspicieux.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          fraud_risk_score: { type: "number" },
          red_flags: { type: "array", items: { type: "string" } },
          trust_level: { type: "string" },
          recommended_actions: { type: "array", items: { type: "string" } }
        }
      }
    });

    return Response.json({ success: true, data: response });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});