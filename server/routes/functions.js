import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readEntity, writeEntity, nextId } from '../utils/jsonStore.js';
import { invokeLLM } from './integrations.js';
const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../data/uploads');

const normalizePrompt = (req, name) => {
  const body = req.body || {};
  if (typeof body.prompt === 'string' && body.prompt.trim()) {
    return body.prompt;
  }
  if (body.message) {
    return body.message;
  }
  if (Array.isArray(body.messages)) {
    return body.messages.map((item) => `${item.role}: ${item.content}`).join('\n');
  }
  if (body.data) {
    return JSON.stringify(body.data, null, 2);
  }
  return `Run ${name} with payload ${JSON.stringify(body, null, 2)}`;
};

const createEntityRecord = (entity, payload) => {
  const records = readEntity(entity);
  const record = {
    id: nextId(entity),
    created_at: new Date().toISOString(),
    ...payload
  };
  records.push(record);
  writeEntity(entity, records);
  return record;
};

const aiHandler = async (req, name) => {
  const { provider, model, temperature } = req.body || {};
  const prompt = normalizePrompt(req, name);
  const response = await invokeLLM({ prompt, provider, model, temperature });
  const result = response.result || response;
  return {
    success: true,
    reply: result,
    content: result,
    message: result
  };
};

const handlers = {
  aiChat: aiHandler,
  chatgpt: aiHandler,
  aiFlashSaleSuggestion: aiHandler,
  aiMatchingBuyerSeller: aiHandler,
  aiListingWriter: aiHandler,
  aiFraudDetection: aiHandler,
  aiMarketPriceEstimation: aiHandler,
  aiSmartNotifications: aiHandler,
  aiOpportunitiesScouting: aiHandler,
  aiOpportunitiesScoutingHourly: aiHandler,

  moderateReview: async (req) => {
    const { review_id, action } = req.body || {};
    const reviews = readEntity('Review');
    const index = reviews.findIndex((review) => String(review.id) === String(review_id));
    if (index === -1) {
      return { success: false, error: 'Review not found' };
    }
    reviews[index].status = action === 'approve' ? 'approved' : 'rejected';
    reviews[index].moderated_at = new Date().toISOString();
    writeEntity('Review', reviews);
    return { success: true, review: reviews[index] };
  },

  moderateReviewAI: aiHandler,
  moderateListingAI: aiHandler,
  moderateChatMessage: aiHandler,
  verifyKYCWithVision: async (req) => {
    const { email, full_name, phone, address, id_type, identity_image_url, selfie_image_url } = req.body || {};
    if (!email || !identity_image_url || !selfie_image_url) {
      return { success: false, error: 'Missing KYC data' };
    }
    const records = readEntity('UserKYC');
    const existingIndex = records.findIndex((item) => item.email === email);
    const record = {
      id: existingIndex !== -1 ? records[existingIndex].id : nextId('UserKYC'),
      email,
      full_name,
      phone,
      address,
      id_type,
      identity_image_url,
      selfie_image_url,
      status: 'verified',
      verified_at: new Date().toISOString()
    };
    if (existingIndex !== -1) {
      records[existingIndex] = { ...records[existingIndex], ...record };
    } else {
      records.push(record);
    }
    writeEntity('UserKYC', records);
    return { success: true, record };
  },

  generateMissionDetails: async (req) => {
    const { description, location, reward, client_name, client_email } = req.body || {};
    const mission = createEntityRecord('Mission', {
      title: `Mission: ${description?.slice(0, 32) || 'Nouvelle mission'}`,
      description: description || 'Détails générés par l’IA.',
      location: location || 'Non précisée',
      reward: reward || 0,
      client_name: client_name || 'Client OXCAR',
      client_email: client_email || null,
      status: 'available',
      category: 'general'
    });
    return {
      success: true,
      mission_id: mission.id,
      content: mission.description,
      message: 'Mission créée avec succès',
      data: mission
    };
  },

  generateOpportunityDetails: async (req) => {
    const { description, location, budget } = req.body || {};
    const opportunity = createEntityRecord('Opportunity', {
      title: `Opportunité: ${description?.slice(0, 32) || 'Nouvelle opportunité'}`,
      description: description || 'Détails générés par l’IA.',
      location: location || 'Non précisée',
      budget: budget || 0,
      status: 'open',
      category: 'general'
    });
    return {
      success: true,
      opportunity_id: opportunity.id,
      content: opportunity.description,
      message: 'Opportunité créée avec succès',
      data: opportunity
    };
  },

  generateAddictiveSpots: async (req) => {
    const { spotType } = req.body || {};
    const spot = `Découvrez ${spotType || 'un spot'} irrésistible qui attire l’attention et augmente les conversions.`;
    return { success: true, spot, content: spot, message: 'Spot généré' };
  },

  generateAutoAnnouncements: async (req) => {
    const { category, country, city } = req.body || {};
    const message = `Nouvelle annonce ${category || 'générale'} disponible ${city ? `à ${city}` : ''} ${country ? `, ${country}` : ''}. Publiez-la pour atteindre vos clients rapidement.`;
    return { success: true, message, announcement: message };
  },

  marketIntelligence: async (req) => {
    const { query } = req.body || {};
    const prompt = query || 'Provide market intelligence for a local small business marketplace.';
    const result = await invokeLLM({ prompt, provider: 'openrouter', model: 'gpt-4o-mini' });
    return { success: true, intelligence: result.result || result, message: result.result || result };
  },

  priceComparisonScraper: async (req) => {
    const { source, items } = req.body || {};
    const results = (items || ['Produit A', 'Produit B']).map((item, index) => ({
      item,
      bestPrice: `${(Math.random() * 120 + 10).toFixed(2)}`,
      currency: 'USD',
      source: `Vendor ${index + 1}`
    }));
    return {
      success: true,
      source: source || 'price-comparison-service',
      results,
      scraped: results.length,
      published: results.length,
      newProducts: results.map((item, index) => ({
        id: String(index + 1),
        name: item.item || `Produit ${index + 1}`,
        price: item.bestPrice,
        marketplace: item.source
      }))
    };
  },

  scrapeOpportunities: async (req) => {
    const { query } = req.body || {};
    const records = [
      createEntityRecord('Opportunity', {
        title: `Recherche de clients à ${query || 'votre région'}`,
        description: `Recherche d'opportunités pour les transporteurs et livreurs dans ${query || 'votre zone'}`,
        location: query || 'Région locale',
        budget: 0,
        status: 'open',
        category: 'transport'
      }),
      createEntityRecord('Opportunity', {
        title: `Promotion de services dans ${query || 'votre ville'}`,
        description: 'Identifier des besoins spécifiques pour les commerçants et prestataires locaux.',
        location: query || 'Région locale',
        budget: 0,
        status: 'open',
        category: 'marketing'
      })
    ];
    return { success: true, count: records.length, opportunities: records };
  },

  sendPromoToLeads: async (req) => {
    const { promotion, leads } = req.body || {};
    return {
      success: true,
      message: `Promo envoyée à ${Array.isArray(leads) ? leads.length : 0} leads.`,
      promotion: promotion || null
    };
  },

  convertLeadsToUsers: async (req) => {
    const { leads } = req.body || {};
    const converted = Array.isArray(leads) ? leads.length : 0;
    return { success: true, converted, message: `${converted} leads convertis en utilisateurs.` };
  },

  consumeCredits: async (req) => {
    const { userId, amount } = req.body || {};
    return { success: true, userId, amountConsumed: amount || 0, remainingCredits: 100 - (amount || 0) };
  },

  convertToken: async (req) => {
    const { amount, from, to } = req.body || {};
    return { success: true, convertedAmount: amount || 0, from: from || 'USD', to: to || 'TOKEN' };
  },

  transferToken: async (req) => {
    const { fromUserId, toUserId, amount } = req.body || {};
    return { success: true, fromUserId, toUserId, amountTransferred: amount || 0 };
  },

  estimateTrip: async (req) => {
    const { pickup_address, dropoff_address, vehicle_type } = req.body || {};
    const distance = Math.max(1, Math.floor(Math.random() * 15) + 1);
    const duration = Math.max(5, Math.floor(distance * 4 + Math.random() * 20));
    return {
      success: true,
      distance,
      duration,
      breakdown: {
        distance,
        duration,
        route: `${pickup_address || 'Lieu A'} → ${dropoff_address || 'Lieu B'}`
      }
    };
  },

  calculateSurgePricing: async (req) => {
    const { distance_km, duration_minutes, vehicle_type } = req.body || {};
    const baseCost = Math.max(200, Math.round((distance_km || 1) * 120 + (duration_minutes || 10) * 15));
    const surgeMultiplier = Math.min(2, 1 + Math.random() * 0.4);
    const surgedCost = Math.round(baseCost * surgeMultiplier);
    return {
      success: true,
      base_cost: baseCost,
      surged_cost: surgedCost,
      surge_multiplier: Number(surgeMultiplier.toFixed(2)),
      demand_count: Math.ceil((distance_km || 1) * 3),
      breakdown: {
        baseCost,
        distance: distance_km || 0,
        duration: duration_minutes || 0
      }
    };
  },

  matchTransportClients: async (req) => {
    const { pickup_address, dropoff_address } = req.body || {};
    return {
      success: true,
      matches: [
        {
          id: 'match-1',
          pickup_address: pickup_address || 'Lieu A',
          dropoff_address: dropoff_address || 'Lieu B',
          client_name: 'Ali',
          contact_phone: '+22912345678',
          estimated_price: 4500,
          created_date: new Date().toISOString()
        },
        {
          id: 'match-2',
          pickup_address: pickup_address || 'Lieu A',
          dropoff_address: dropoff_address || 'Lieu B',
          client_name: 'Fatou',
          contact_phone: '+22987654321',
          estimated_price: 5200,
          created_date: new Date().toISOString()
        }
      ]
    };
  },

  checkUserBlocked: async (req) => {
    const { user_email } = req.body || {};
    return { success: true, blocked: false, email: user_email || null };
  },

  welcomeCredits: async (req) => {
    const { email } = req.body || {};
    if (email) {
      const users = readEntity('users');
      const index = users.findIndex((user) => user.email === email);
      if (index !== -1) {
        users[index].credits = (users[index].credits || 0) + 50;
        writeEntity('users', users);
      }
    }
    return { success: true, message: 'Crédits de bienvenue appliqués' };
  },

  stripeAnalyticsCheckout: async (req) => {
    const { price_id } = req.body || {};
    return {
      success: true,
      url: `https://example.com/checkout/analytics?price_id=${encodeURIComponent(price_id || 'unknown')}`
    };
  },

  geniuspayInitiate: async (req) => {
    const { amount, description, type, subscription_id } = req.body || {};
    return {
      success: true,
      checkout_url: `https://example.com/geniuspay/checkout?amount=${encodeURIComponent(amount || 0)}&type=${encodeURIComponent(type || 'topup')}`
    };
  },

  initiateCreditTopup: async (req) => {
    const { pack_id } = req.body || {};
    return {
      success: true,
      payment_url: `https://example.com/topup?pack_id=${encodeURIComponent(pack_id || 'default')}`
    };
  },

  exportDashboardPDF: async (req) => {
    const fileName = `dashboard-${Date.now()}.pdf`;
    const filePath = path.join(uploadsDir, fileName);
    const pdfContent = `%PDF-1.4\n1 0 obj<<>>endobj\n2 0 obj<< /Type /Catalog /Pages 3 0 R >>endobj\n3 0 obj<< /Type /Pages /Kids [4 0 R] /Count 1 >>endobj\n4 0 obj<< /Type /Page /Parent 3 0 R /MediaBox [0 0 612 792] /Contents 5 0 R /Resources << /Font << /F1 6 0 R >> >> >>endobj\n5 0 obj<< /Length 44 >>stream\nBT /F1 24 Tf 100 700 Td (OXCAR Dashboard Export) Tj ET\nendstream\nendobj\n6 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\nxref\n0 7\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000117 00000 n \n0000000223 00000 n \n0000000314 00000 n \n0000000388 00000 n \ntrailer<< /Root 2 0 R /Size 7 >>\nstartxref\n471\n%%EOF`;
    fs.writeFileSync(filePath, pdfContent, 'utf8');
    return {
      success: true,
      file_url: `/uploads/${fileName}`
    };
  }
};

router.post('/:name', async (req, res) => {
  const name = req.params.name;
  const handler = handlers[name] || ((req) => aiHandler(req, name));
  try {
    const result = await handler(req, name);
    return res.json(result);
  } catch (error) {
    console.error(`[functions] ${name} error`, error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

export default router;
