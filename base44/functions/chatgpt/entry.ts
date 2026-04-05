import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';
import OpenAI from 'npm:openai';

const openai = new OpenAI({
  apiKey: Deno.env.get("OPENAI_API_KEY"),
});

const PROMPTS = {
  product_description: (name, category) =>
    `Tu es un expert en marketing africain pour la marketplace OXCAR (Côte d'Ivoire).
Génère une description commerciale accrocheuse et concise (3-4 phrases max) pour ce produit en vente :
- Nom : "${name}"
- Catégorie : "${category || 'général'}"
Inclus les bénéfices clés, un argument de vente fort et un appel à l'action discret. Écris en français simple et percutant.`,

  service_description: (name, category) =>
    `Tu es un expert en marketing africain pour la marketplace OXCAR (Côte d'Ivoire).
Génère une description professionnelle et convaincante (3-4 phrases) pour ce service :
- Nom : "${name}"
- Catégorie : "${category || 'services'}"
Mets en avant l'expertise, la fiabilité et les avantages pour le client. Français clair et professionnel.`,

  flash_sale_description: (name, price, discount) =>
    `Tu es un expert en marketing d'urgence pour la marketplace OXCAR (Côte d'Ivoire).
Génère une description courte et urgente (2-3 phrases) pour cette vente flash :
- Produit : "${name}"
- Prix flash : ${price} FCFA${discount ? ` (-${discount}%)` : ''}
Crée un sentiment d'urgence, met en avant l'économie réalisée. Phrases courtes, impactantes, en français.`,

  opportunity_description: (title, type) =>
    `Tu es un conseiller en business pour OXCAR (Côte d'Ivoire).
Génère une description professionnelle (4-5 phrases) pour cette opportunité :
- Titre : "${title}"
- Type : "${type || 'opportunité'}"
Explique clairement l'opportunité, ses avantages, les prérequis et comment postuler/contacter. Français professionnel.`,
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    const body = await req.json();
    const { message, history = [], mode, data = {} } = body;

    // Mode génération de contenu
    if (mode && PROMPTS[mode]) {
      let prompt;
      if (mode === 'product_description') prompt = PROMPTS.product_description(data.name, data.category);
      else if (mode === 'service_description') prompt = PROMPTS.service_description(data.name, data.category);
      else if (mode === 'flash_sale_description') prompt = PROMPTS.flash_sale_description(data.name, data.price, data.discount);
      else if (mode === 'opportunity_description') prompt = PROMPTS.opportunity_description(data.title, data.type);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
        temperature: 0.8,
      });

      return Response.json({ 
        success: true,
        content: completion.choices[0].message.content.trim()
      });
    }

    // Mode chatbot conversationnel
    if (!message) {
      return Response.json({ error: 'Message requis' }, { status: 400 });
    }

    const systemPrompt = `Tu es l'assistant IA d'OXCAR, la marketplace intelligente africaine qui connecte acheteurs, vendeurs et prestataires de services en Côte d'Ivoire.
Tu aides avec : publication d'annonces, transport/livraison, missions rémunérées, portefeuille/paiements, opportunités d'affaires.
Réponds en français, de façon concise et utile. Sois amical et orienté solutions.
${user ? `Utilisateur : ${user.full_name} (${user.role})` : ''}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.slice(-10),
        { role: 'user', content: message }
      ],
      max_tokens: 600,
      temperature: 0.7,
    });

    return Response.json({ reply: completion.choices[0].message.content });
  } catch (error) {
    console.error('ChatGPT error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});