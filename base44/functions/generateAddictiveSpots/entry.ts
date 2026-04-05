import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { spotType = 'all' } = await req.json();

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Génère 1 spot viral en français pour une plateforme marketplace OXCAR (ventes, services, opportunités, transport).
Type: ${spotType === 'all' ? 'mélangé' : spotType}
${spotType === 'all' || spotType === 'testimonial' ? `
Testimonial: "Témoignage émouvant d'un vendeur/client heureux avec résultat chiffré. Max 150 mots."
` : ''}
${spotType === 'all' || spotType === 'stat' ? `
Stat: "Fait impressionnant sur OXCAR (ex: '2400+ produits', '890+ services', '+50% revenu des vendeurs'). Format: emoji + chiffre + impact."
` : ''}
${spotType === 'all' || spotType === 'quote' ? `
Quote: "Citation inspirante + call-to-action abonner (ex: 'Gagnez plus... Rejoignez 10k vendeurs!). Max 80 mots."
` : ''}

Réponds UNIQUEMENT en JSON: {"type":"testimonial|stat|quote", "content":"le contenu", "emoji":"🎯"}`,
      response_json_schema: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          content: { type: 'string' },
          emoji: { type: 'string' }
        }
      }
    });

    return Response.json({
      success: true,
      spot: response
    });
  } catch (error) {
    console.error('Generate spots error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});