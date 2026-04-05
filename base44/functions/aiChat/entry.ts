import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

const callOllamaChat = async (messages, model = 'mistral', options = {}) => {
  const response = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      temperature: options.temperature || 0.7,
      ...options
    })
  });

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.message.content;
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, context_type = 'general', provider = 'gpt', model = 'mistral' } = await req.json();

    if (!message) {
      return Response.json({ error: 'message required' }, { status: 400 });
    }

    let systemPrompt = `Tu es un assistant IA utile pour la plateforme OXCAR (marketplace africaine). 
Tu aides les utilisateurs avec:
- Conseils marketplace (trouver produits, vendre, évaluer)
- Services locaux et transport
- Opportunités commerciales
- Recommandations
Sois amical, direct et utile. Réponds en français.`;

    if (context_type === 'seller') {
      systemPrompt += '\nL\'utilisateur est vendeur. Aide-le avec ses annonces et ventes.';
    } else if (context_type === 'buyer') {
      systemPrompt += '\nL\'utilisateur est acheteur. Aide-le à trouver des produits et services.';
    }

    let reply;

    if (provider === 'ollama') {
      reply = await callOllamaChat(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        model,
        { temperature: 0.7 }
      );
    } else {
      reply = await base44.integrations.Core.InvokeLLM({
        prompt: message,
        model: 'gpt_5_mini',
        add_context_from_internet: false
      });
    }

    return Response.json({
      success: true,
      reply,
      context: context_type
    });
  } catch (error) {
    console.error('Chat error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});