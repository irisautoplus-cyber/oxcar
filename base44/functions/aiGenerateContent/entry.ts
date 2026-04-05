import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

const callOllama = async (prompt, model = 'mistral', options = {}) => {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt,
      stream: false,
      temperature: options.temperature || 0.7,
      ...options
    })
  });

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.response;
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, content, language = 'fr', provider = 'gpt', model = 'mistral' } = await req.json();

    if (!type || !content) {
      return Response.json({ error: 'type and content required' }, { status: 400 });
    }

    let prompt = '';

    if (type === 'product_description') {
      prompt = `Tu es un expert en e-commerce. À partir du titre de produit: "${content}", génère une description courte, attractive et optimisée SEO en ${language}.
      
Réponds en JSON: { "title": "titre optimisé", "description": "description courte (50-100 mots)", "keywords": ["mot1", "mot2", "mot3"] }`;
    } 
    else if (type === 'service_description') {
      prompt = `Tu es un expert en services. À partir du nom du service: "${content}", génère une description courte, professionnelle et attractive en ${language}.
      
Réponds en JSON: { "title": "titre optimisé", "description": "description courte (50-100 mots)", "benefits": ["bénéfice1", "bénéfice2"] }`;
    }
    else if (type === 'opportunity_description') {
      prompt = `Tu es un expert en opportunités commerciales. À partir du titre: "${content}", génère une description convaincante et détaillée en ${language}.
      
Réponds en JSON: { "description": "description détaillée (100-150 mots)", "why_important": "pourquoi c'est une bonne opportunité" }`;
    }
    else if (type === 'flash_sale_pitch') {
      prompt = `Tu es un expert marketing. À partir du produit: "${content}", crée un pitch de vente flash court, urgent et persuasif en ${language}.
      
Réponds en JSON: { "pitch": "texte court et urgant (30-50 mots)", "call_to_action": "un CTA percutant" }`;
    }

    let response;

    if (provider === 'ollama') {
      const result = await callOllama(prompt, model, { temperature: 0.8 });
      response = JSON.parse(result);
    } else {
      response = await base44.integrations.Core.InvokeLLM({
        prompt,
        model: 'gpt_5',
        response_json_schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            keywords: { type: 'array', items: { type: 'string' } },
            benefits: { type: 'array', items: { type: 'string' } },
            why_important: { type: 'string' },
            pitch: { type: 'string' },
            call_to_action: { type: 'string' }
          }
        }
      });
    }

    return Response.json({
      success: true,
      content: response,
      type
    });
  } catch (error) {
    console.error('AI generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});