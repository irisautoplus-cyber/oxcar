import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

// Cache en mémoire (TTL: 5 minutes)
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;

const getCacheKey = (category, limit) => `rec_${category}_${limit}`;
const getCached = (key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.time > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data;
};

const callOllama = async (prompt, model = 'mistral') => {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt,
      stream: false,
      temperature: 0.5,
      top_k: 40,
      top_p: 0.9,
      num_predict: 200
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

    const { category = 'all', limit = 3 } = await req.json();
    const cacheKey = getCacheKey(category, limit);
    
    // Vérifier le cache
    const cached = getCached(cacheKey);
    if (cached) {
      return Response.json({
        success: true,
        recommendations: cached,
        user_email: user.email,
        cached: true
      });
    }

    const [products, services] = await Promise.all([
      base44.asServiceRole.entities.Product.filter({ is_featured: true }, '-created_date', 15),
      base44.asServiceRole.entities.Service.filter({ category }, '-created_date', 15)
    ]);

    // Prompt ultra-optimisé
    const prompt = `Recommande ${limit} items (produits/services) pour catégorie: ${category}.
Produits: ${products.map(p => `${p.name}(${p.price}FCFA,${p.rating || 0}⭐)`).join(' | ')}
Services: ${services.map(s => `${s.name}(${s.rating || 0}⭐)`).join(' | ')}
Réponds JSON: {"recommendations":[{"name":"","type":"product|service","reason":""}]}`;

    const result = await callOllama(prompt, 'mistral');
    
    let response;
    try {
      response = JSON.parse(result);
    } catch {
      response = { recommendations: [] };
    }

    const recommendations = response.recommendations?.slice(0, limit) || [];
    cache.set(cacheKey, { time: Date.now(), data: recommendations });

    return Response.json({
      success: true,
      recommendations,
      user_email: user.email,
      cached: false
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});