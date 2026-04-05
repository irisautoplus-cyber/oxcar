import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { description, location, reward, client_name, client_email } = await req.json();

    // Call AI to generate mission details
    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un assistant pour créer des descriptions de missions/tâches rémunérées.

L'utilisateur a fourni:
- Description: ${description}
- Localisation: ${location}
- Budget: ${reward} FCFA

En te basant sur cette description, génère un JSON avec:
1. title: Un titre court et attrayant (max 50 caractères)
2. category: Choisis parmi: ménage, courses, déménagement, bricolage, babysitting, jardinage, informatique, livraison, aide_administrative, autre
3. required_skills: Compétences requises (texte court)
4. duration_hours: Durée estimée en heures (nombre)

Réponds UNIQUEMENT avec du JSON valide, aucun texte supplémentaire.`,
      response_json_schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          category: { type: 'string' },
          required_skills: { type: 'string' },
          duration_hours: { type: 'number' }
        },
        required: ['title', 'category', 'required_skills', 'duration_hours']
      }
    });

    if (!aiResponse.data) {
      throw new Error('AI generation failed');
    }

    const generatedData = aiResponse.data;

    // Create mission in database
    const mission = await base44.asServiceRole.entities.Mission.create({
      title: generatedData.title,
      description,
      category: generatedData.category,
      location,
      reward: parseFloat(reward),
      required_skills: generatedData.required_skills,
      duration_hours: generatedData.duration_hours,
      posting_date: new Date().toISOString(),
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      status: 'available',
      client_name,
      client_email,
      client_phone: '',
    });

    console.log('Mission created:', mission.id);

    return Response.json({
      success: true,
      mission_id: mission.id,
      title: generatedData.title,
      category: generatedData.category,
    });
  } catch (error) {
    console.error('Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});