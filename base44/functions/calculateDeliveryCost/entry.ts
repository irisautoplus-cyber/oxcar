import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { buyerLocation, sellerLocation } = await req.json();

    if (!buyerLocation || !sellerLocation) {
      return Response.json({ error: 'Missing locations' }, { status: 400 });
    }

    // Appel à l'API LLM pour calculer la distance approximative
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Estime la distance routière approximative en kilomètres entre "${buyerLocation}" et "${sellerLocation}" en Côte d'Ivoire. Réponds UNIQUEMENT avec un nombre (ex: 15.5). Si l'une des villes n'existe pas, réponds avec 10 comme défaut.`,
      model: 'gemini_3_flash',
    });

    const distance = parseFloat(response);
    
    // Pricing: 500 FCFA par km
    const costPerKm = 500;
    const baseCost = 1000; // Coût minimal
    const deliveryCost = Math.max(baseCost, Math.round(distance * costPerKm));

    return Response.json({
      distance: distance || 10,
      deliveryCost,
      baseCost,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});