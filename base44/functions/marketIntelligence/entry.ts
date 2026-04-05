import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

// Sources de données publiques légitimes
const RSS_SOURCES = [
  // Actualités économiques africaines
  { name: 'Jeune Afrique', url: 'https://www.jeuneafrique.com/feed/', category: 'news', region: 'africa' },
  { name: 'Agence Ecofin', url: 'https://www.agenceecofin.com/rss/all', category: 'economy', region: 'africa' },
  { name: 'Financial Afrik', url: 'https://www.financialafrik.com/feed/', category: 'finance', region: 'africa' },
  { name: 'Abidjan.net', url: 'https://news.abidjan.net/rss', category: 'news', region: 'ivory-coast' },
  { name: 'Fratmat CI', url: 'https://www.fratmat.info/rss', category: 'news', region: 'ivory-coast' },
  { name: 'Africa Business', url: 'https://africa.businessinsider.com/rss', category: 'business', region: 'africa' },
  { name: 'Weetracker', url: 'https://weetracker.com/feed/', category: 'tech', region: 'africa' },
  { name: 'Disrupt Africa', url: 'https://disrupt-africa.com/feed/', category: 'startup', region: 'africa' },
];

// APIs ouvertes marchés publics & prix
const PUBLIC_APIS = [
  { name: 'Open Data CI', url: 'https://data.gouv.ci/api/3/action/package_list', region: 'ivory-coast' },
  { name: 'World Bank Africa', url: 'https://api.worldbank.org/v2/country/CI;SN;CM;GH;NG/indicator/NY.GDP.MKTP.CD?format=json&mrv=1', region: 'africa' },
  { name: 'FAO Africa Prices', url: 'https://statistics.fao.org/api/v0/en/data/FPPP?country=125&element=5530&format=json', region: 'africa' },
];

// Mots-clés par catégorie pour filtrage intelligent
const KEYWORDS_BY_CATEGORY = {
  electronique: ['smartphone', 'téléphone', 'laptop', 'ordinateur', 'tablette', 'écran', 'accessoire'],
  mode: ['vêtement', 'habit', 'robe', 'tissu', 'bazin', 'wax', 'pagne'],
  alimentation: ['vivrier', 'riz', 'huile', 'tomate', 'marché', 'prix alimentaire'],
  immobilier: ['appartement', 'villa', 'terrain', 'location', 'vente immobilière'],
  automobile: ['véhicule', 'voiture', 'moto', 'camion', 'transport'],
  services: ['prestataire', 'agence', 'consultant', 'formation', 'service'],
  opportunite: ['investissement', 'partenariat', 'franchise', 'appel offre', 'marché public'],
};

async function fetchRSSFeed(source) {
  try {
    const response = await fetch(source.url, {
      headers: { 'User-Agent': 'OXCAR-MarketBot/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    const text = await response.text();
    
    // Parser RSS basique (extraire titres et descriptions)
    const items = [];
    const itemRegex = /<item[^>]*>([\s\S]*?)<\/item>/gi;
    const titleRegex = /<title[^>]*><!\[CDATA\[([^\]]*)\]\]><\/title>|<title[^>]*>([^<]*)<\/title>/i;
    const descRegex = /<description[^>]*><!\[CDATA\[([^\]]*)\]\]><\/description>|<description[^>]*>([^<]*)<\/description>/i;
    const linkRegex = /<link[^>]*>([^<]*)<\/link>/i;
    const dateRegex = /<pubDate[^>]*>([^<]*)<\/pubDate>/i;

    let match;
    while ((match = itemRegex.exec(text)) !== null && items.length < 5) {
      const itemContent = match[1];
      const titleMatch = titleRegex.exec(itemContent);
      const descMatch = descRegex.exec(itemContent);
      const linkMatch = linkRegex.exec(itemContent);
      const dateMatch = dateRegex.exec(itemContent);

      const title = (titleMatch?.[1] || titleMatch?.[2] || '').trim();
      const desc = (descMatch?.[1] || descMatch?.[2] || '').trim().substring(0, 200);
      const link = (linkMatch?.[1] || '').trim();
      const date = dateMatch?.[1] || new Date().toISOString();

      if (title) {
        items.push({ title, description: desc, link, date, source: source.name, category: source.category, region: source.region });
      }
    }
    return items;
  } catch (e) {
    console.warn(`RSS fetch failed for ${source.name}:`, e.message);
    return [];
  }
}

async function fetchWorldBankData() {
  try {
    const response = await fetch(PUBLIC_APIS[1].url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    const data = await response.json();
    return data[1]?.slice(0, 5).map(d => ({
      country: d.country?.value,
      year: d.date,
      gdp: d.value,
    })) || null;
  } catch (e) {
    console.warn('World Bank API failed:', e.message);
    return null;
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Accès admin requis' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { region = 'all', category = 'all', source_types = ['rss', 'api', 'ai'] } = body;

    console.log(`Démarrage veille multi-sources: région=${region}, catégorie=${category}`);

    const results = {
      rss_articles: [],
      market_data: null,
      ai_insights: [],
      opportunities_created: 0,
      errors: [],
      timestamp: new Date().toISOString(),
    };

    // ── 1. Flux RSS ──────────────────────────────────────────
    if (source_types.includes('rss')) {
      const filteredSources = RSS_SOURCES.filter(s =>
        region === 'all' || s.region === region || s.region === 'africa'
      );
      
      const rssPromises = filteredSources.map(s => fetchRSSFeed(s));
      const rssResults = await Promise.allSettled(rssPromises);
      
      for (const r of rssResults) {
        if (r.status === 'fulfilled') {
          results.rss_articles.push(...r.value);
        }
      }
      console.log(`RSS: ${results.rss_articles.length} articles collectés`);
    }

    // ── 2. Données marchés publics (World Bank) ───────────────
    if (source_types.includes('api')) {
      results.market_data = await fetchWorldBankData();
      console.log(`API: données marché=${results.market_data ? 'OK' : 'indisponible'}`);
    }

    // ── 3. Analyse IA des données collectées ─────────────────
    if (source_types.includes('ai') && results.rss_articles.length > 0) {
      const articlesText = results.rss_articles
        .slice(0, 15)
        .map(a => `- [${a.source}] ${a.title}: ${a.description}`)
        .join('\n');

      const marketDataText = results.market_data
        ? `\nDonnées économiques Banque Mondiale: ${JSON.stringify(results.market_data)}`
        : '';

      const categoryFilter = category !== 'all'
        ? `Concentre-toi sur la catégorie: ${category}.`
        : 'Couvre toutes les catégories pertinentes.';

      const prompt = `Tu es un expert en intelligence économique africaine pour la plateforme OXCAR (marketplace Afrique de l'Ouest).

Analyse ces actualités et données de marché pour en extraire des opportunités business concrètes:

${articlesText}
${marketDataText}

${categoryFilter}

Génère exactement 5 opportunités business actionnables basées sur ces données réelles.
Chaque opportunité doit être réaliste, localisée en Afrique de l'Ouest et exploitable sur OXCAR.

Réponds uniquement en JSON avec ce format exact:
{
  "opportunities": [
    {
      "title": "Titre court et accrocheur",
      "description": "Description détaillée de 100-150 mots avec contexte marché basé sur les actualités",
      "type": "achat_groupé|partenariat|franchise|investissement|emploi|autre",
      "location": "Ville, Pays",
      "budget": 500000,
      "is_urgent": false,
      "source_article": "Nom de la source qui a inspiré cette opportunité",
      "market_signal": "Signal de marché détecté"
    }
  ],
  "market_summary": "Résumé des tendances marché en 2-3 phrases",
  "trending_sectors": ["secteur1", "secteur2", "secteur3"]
}`;

      const aiResponse = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            opportunities: { type: 'array' },
            market_summary: { type: 'string' },
            trending_sectors: { type: 'array', items: { type: 'string' } },
          },
        },
      });

      results.ai_insights = aiResponse;

      // Créer les opportunités en base
      if (aiResponse?.opportunities?.length > 0) {
        for (const opp of aiResponse.opportunities) {
          try {
            await base44.asServiceRole.entities.Opportunity.create({
              title: opp.title,
              description: `${opp.description}\n\n📡 Source: ${opp.source_signal || opp.source_article || 'Veille IA multi-sources'}\n📊 Signal: ${opp.market_signal || ''}`,
              type: opp.type || 'autre',
              location: opp.location || 'Afrique de l\'Ouest',
              budget: opp.budget || 0,
              is_urgent: opp.is_urgent || false,
              contact_name: 'OXCAR Intelligence',
              contact_email: 'intelligence@oxcar.com',
            });
            results.opportunities_created++;
          } catch (e) {
            results.errors.push(`Création opportunité: ${e.message}`);
          }
        }
      }
    }

    console.log(`Veille terminée: ${results.opportunities_created} opportunités créées`);

    return Response.json({
      success: true,
      rss_count: results.rss_articles.length,
      market_data_available: !!results.market_data,
      opportunities_created: results.opportunities_created,
      market_summary: results.ai_insights?.market_summary || null,
      trending_sectors: results.ai_insights?.trending_sectors || [],
      top_articles: results.rss_articles.slice(0, 8),
      errors: results.errors,
      timestamp: results.timestamp,
    });

  } catch (error) {
    console.error('Erreur veille multi-sources:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});