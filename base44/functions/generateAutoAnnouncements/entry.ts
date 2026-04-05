import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

const productCategories = ['électronique', 'mode', 'alimentation', 'maison', 'beauté', 'sport'];
const serviceCategories = ['plomberie', 'electricité', 'coiffure', 'dépannage', 'ménage', 'couture_mode'];
const opportunityTypes = ['achat_groupé', 'partenariat', 'franchise', 'investissement', 'emploi'];

const productItems = [
  { name: 'Téléphone dernier modèle', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400', category: 'électronique' },
  { name: 'Ordinateur portable haute performance', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400', category: 'électronique' },
  { name: 'Batterie externe 20000mAh', image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400', category: 'électronique' },
  { name: 'Robe élégante', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400', category: 'mode' },
  { name: 'Chemise premium', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400', category: 'mode' },
  { name: 'Baskets sport confortables', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', category: 'sport' },
  { name: 'Riz de qualité', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', category: 'alimentation' },
  { name: 'Huile d\'arachide', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', category: 'alimentation' },
  { name: 'Tomates fraiches', image: 'https://images.unsplash.com/photo-1546094096-0df4bcaad88a?w=400', category: 'alimentation' },
  { name: 'Canapé moderne', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', category: 'maison' },
  { name: 'Chaise ergonomique', image: 'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=400', category: 'maison' },
  { name: 'Table de salon', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', category: 'maison' },
  { name: 'Crème visage bio', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400', category: 'beauté' },
  { name: 'Shampoing naturel', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400', category: 'beauté' },
  { name: 'Parfum luxe', image: 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400', category: 'beauté' },
  { name: 'Vélo de montagne', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', category: 'sport' },
  { name: 'Haltères ajustables', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', category: 'sport' },
  { name: 'Tapis de yoga', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400', category: 'sport' },
];
const productNames = productItems.map(p => p.name);

const serviceNames = [
  'Réparation plomberie urgente', 'Installation électrique complète', 'Coupe coiffure premium',
  'Dépannage moto professionnel', 'Nettoyage complet maison', 'Couture retouche vêtements'
];

const opportunityTitles = [
  'Achat groupé électronique', 'Partenariat commercial B2B', 'Franchise commerce local',
  'Investissement secteur agriculture', 'Emploi cadre administration'
];

function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function generatePrice() {
  return Math.floor(Math.random() * 100000) + 5000;
}

async function generateProducts(base44, count = 3, location = 'Abidjan') {
  const products = [];
  for (let i = 0; i < count; i++) {
    const item = getRandomItem(productItems);
    const product = {
      name: item.name,
      description: 'Produit de haute qualité, livraison rapide disponible',
      price: generatePrice(),
      category: item.category,
      image_url: item.image,
      seller_name: `Vendeur${Math.floor(Math.random() * 1000)}`,
      seller_location: location,
      contact_email: `vendeur${Math.floor(Math.random() * 10000)}@oxcar.com`,
      rating: 4 + Math.random(),
      stock: Math.floor(Math.random() * 50) + 5,
      is_featured: true,
      delivery_available: true
    };
    products.push(product);
  }
  
  if (products.length > 0) {
    await base44.asServiceRole.entities.Product.bulkCreate(products);
    console.log(`✓ ${products.length} produits générés`);
  }
}

async function generateServices(base44, count = 2, location = 'Abidjan') {
  const services = [];
  for (let i = 0; i < count; i++) {
    const service = {
      name: getRandomItem(serviceNames),
      description: 'Service professionnel de qualité avec garantie satisfaction',
      price_min: generatePrice(),
      price_max: generatePrice() + 50000,
      category: getRandomItem(serviceCategories),
      provider_name: `Prestataire${Math.floor(Math.random() * 1000)}`,
      provider_location: location,
      contact_email: `prestataire${Math.floor(Math.random() * 10000)}@oxcar.com`,
      contact_phone: '+225' + Math.floor(Math.random() * 900000000) + 100000000,
      rating: 4.5 + Math.random() * 0.5,
      image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
      availability: 'disponible',
      is_verified: true,
      intervention_zone: location
    };
    services.push(service);
  }
  
  if (services.length > 0) {
    await base44.asServiceRole.entities.Service.bulkCreate(services);
    console.log(`✓ ${services.length} services générés`);
  }
}

async function generateOpportunities(base44, count = 2, location = 'Abidjan') {
  const opportunities = [];
  for (let i = 0; i < count; i++) {
    const opportunity = {
      title: getRandomItem(opportunityTitles),
      description: 'Opportunité intéressante avec potentiel de revenus élevés',
      type: getRandomItem(opportunityTypes),
      location: location,
      budget: generatePrice() * 2,
      contact_name: `Contact${Math.floor(Math.random() * 1000)}`,
      contact_email: `opportunity${Math.floor(Math.random() * 10000)}@oxcar.com`,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      is_urgent: Math.random() > 0.7
    };
    opportunities.push(opportunity);
  }
  
  if (opportunities.length > 0) {
    await base44.asServiceRole.entities.Opportunity.bulkCreate(opportunities);
    console.log(`✓ ${opportunities.length} opportunités générées`);
  }
}

async function generateFlashSales(base44, count = 2, location = 'Abidjan') {
  const sales = [];
  for (let i = 0; i < count; i++) {
    const originalPrice = generatePrice();
    const salePrice = Math.floor(originalPrice * 0.6);
    const discount = Math.round(((originalPrice - salePrice) / originalPrice) * 100);
    
    const item = getRandomItem(productItems);
    const sale = {
      product_name: item.name,
      description: 'Vente flash limitée - Stocks limités!',
      original_price: originalPrice,
      sale_price: salePrice,
      discount_percent: discount,
      image_url: item.image,
      end_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      stock_remaining: Math.floor(Math.random() * 20) + 5,
      category: item.category,
      seller_name: `VendeurFlash ${location} ${Math.floor(Math.random() * 100)}`,
      contact_email: `flash${Math.floor(Math.random() * 10000)}@oxcar.com`,
      is_active: true
    };
    sales.push(sale);
  }
  
  if (sales.length > 0) {
    await base44.asServiceRole.entities.FlashSale.bulkCreate(sales);
    console.log(`✓ ${sales.length} ventes flash générées`);
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const category = body.category || 'all';
    const country = body.country || null;
    const city = body.city || null;

    // Déterminer la localisation à utiliser
    const location = city || country || 'Abidjan';

    // Générer par catégorie
    if (category === 'all' || category === 'products') {
      await generateProducts(base44, 3, location);
    }
    if (category === 'all' || category === 'services') {
      await generateServices(base44, 2, location);
    }
    if (category === 'all' || category === 'opportunities') {
      await generateOpportunities(base44, 2, location);
    }
    if (category === 'all' || category === 'flash-sales') {
      await generateFlashSales(base44, 2, location);
    }

    const categoryLabel = {
      all: 'toutes les catégories',
      products: 'produits',
      services: 'services',
      opportunities: 'opportunités',
      'flash-sales': 'ventes flash'
    }[category];

    const locationLabel = city ? `${city}${country ? ', ' + country : ''}` : country || 'partout';

    return Response.json({
      success: true,
      message: `✅ Annonces générées pour ${categoryLabel} — ${locationLabel}`
    });
  } catch (error) {
    console.error('Erreur:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});