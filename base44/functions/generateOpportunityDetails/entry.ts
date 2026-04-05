import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { description, location, budget } = await req.json();

    // Call AI to generate opportunity details
    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un assistant pour créer des descriptions d'opportunités commerciales.

L'utilisateur a fourni:
- Description: ${description}
- Localisation: ${location}
- Budget: ${budget} FCFA

En te basant sur cette description, génère un JSON avec:
1. title: Un titre court et percutant (max 60 caractères)
2. type: Choisis parmi: achat_groupé, partenariat, franchise, investissement, emploi, autre
3. is_urgent: true ou false (basé sur le contexte de la description)

Réponds UNIQUEMENT avec du JSON valide, aucun texte supplémentaire.`,
      response_json_schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          type: { type: 'string' },
          is_urgent: { type: 'boolean' }
        },
        required: ['title', 'type', 'is_urgent']
      }
    });

    if (!aiResponse.data) {
      throw new Error('AI generation failed');
    }

    const generatedData = aiResponse.data;

    // Create opportunity in database
    const opportunity = await base44.asServiceRole.entities.Opportunity.create({
      title: generatedData.title,
      description,
      type: generatedData.type,
      location,
      budget: parseFloat(budget),
      contact_name: user.full_name,
      contact_email: user.email,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      is_urgent: generatedData.is_urgent,
    });

    console.log('Opportunity created:', opportunity.id);

    return Response.json({
      success: true,
      opportunity_id: opportunity.id,
      title: generatedData.title,
      type: generatedData.type,
    });
  } catch (error) {
    console.error('Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});