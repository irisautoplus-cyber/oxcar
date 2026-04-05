import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

const countries = ['Côte d\'Ivoire', 'Sénégal', 'Cameroun', 'Mali', 'Benin', 'Niger', 'Ghana', 'Togo'];
const citiesByCountry = {
  'Côte d\'Ivoire': ['Abidjan', 'Yamoussoukro', 'Bouaké', 'Daloa', 'San-Pédro'],
  'Sénégal': ['Dakar', 'Thiès', 'Kaolack', 'Saint-Louis', 'Ziguinchor'],
  'Cameroun': ['Douala', 'Yaoundé', 'Garoua', 'Buea', 'Bafoussam'],
  'Mali': ['Bamako', 'Gao', 'Tombouctou', 'Kayes', 'Ségou'],
  'Benin': ['Cotonou', 'Porto-Novo', 'Parakou', 'Abomey', 'Djougou'],
  'Niger': ['Niamey', 'Maradi', 'Zinder', 'Agadez', 'Dosso'],
  'Ghana': ['Accra', 'Kumasi', 'Tema', 'Takoradi', 'Cape Coast'],
  'Togo': ['Lomé', 'Sokodé', 'Atakpamé', 'Kara', 'Dapaong']
};

const productCategories = ['électronique', 'mode', 'alimentation', 'maison', 'beauté', 'sport', 'autre'];
const serviceCategories = ['livraison', 'restaurant', 'plomberie', 'électricité', 'maçonnerie', 'menuiserie', 'peinture', 'informatique_réparation', 'coiffure', 'massage'];
const missionCategories = ['ménage', 'courses', 'déménagement', 'bricolage', 'babysitting', 'jardinage', 'informatique', 'livraison', 'autre'];
const opportunityCategories = ['import_export', 'distribution', 'fabrication', 'services_b2b', 'agriculture', 'technologie', 'autre'];

const productNames = [
  'Téléphone Samsung A13', 'Laptop Dell', 'Lit King Size', 'Frigo Samsung', 'Climatiseur LG',
  'Robe de soirée', 'T-shirt Supreme', 'Chaussures Nike', 'Sac à main Guess', 'Ceinture cuir',
  'Riz Thaï 10kg', 'Tomates fraîches', 'Poulet fermier', 'Miel naturel', 'Café premium',
  'Carrelage 60x60', 'Peinture blanche', 'Ciment sac', 'Gravier', 'Tuiles'
];

const serviceNames = [
  'Plomberie urgente', 'Réparation climatiseur', 'Peinture intérieure', 'Installation électrique',
  'Maçonnerie générale', 'Menuiserie sur mesure', 'Couture et retouche', 'Coiffure homme',
  'Massage relaxant', 'Nettoyage professionnel', 'Dépannage informatique', 'Développement web'
];

const missionNames = [
  'Nettoyage appartement 3 pièces', 'Courses supermarché', 'Aide déménagement',
  'Petit bricolage cuisine', 'Garde enfant après-école', 'Entretien jardin',
  'Installation ordinateur', 'Livraison colis', 'Aide administrative'
];

const opportunityNames = [
  'Cherche distributeur produits électroniques', 'Demande fourniture textiles pour industrie',
  'Partenariat agricole café/cacao', 'Recherche fournisseur matériaux construction',
  'Opportunité franchise restauration', 'Besoin transporteur logistique régional'
];

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Admin check
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const createdListings = [];

    // Générer produits
    for (let i = 0; i < 3; i++) {
      const country = randomElement(countries);
      const city = randomElement(citiesByCountry[country]);
      
      const product = await base44.entities.Product.create({
        name: randomElement(productNames) + ` (${city})`,
        description: `Produit de qualité disponible à ${city}. Livraison possible.`,
        price: randomInt(5000, 500000),
        category: randomElement(productCategories),
        seller_name: `Vendeur ${randomInt(1000, 9999)}`,
        seller_location: `${city}, ${country}`,
        contact_email: `seller${randomInt(1000, 9999)}@oxcar.local`,
        stock: randomInt(1, 20),
        rating: randomInt(3, 5),
        delivery_available: Math.random() > 0.5
      });
      createdListings.push({ type: 'Product', id: product.id, location: `${city}, ${country}` });
    }

    // Générer services
    for (let i = 0; i < 3; i++) {
      const country = randomElement(countries);
      const city = randomElement(citiesByCountry[country]);

      const service = await base44.entities.Service.create({
        name: randomElement(serviceNames),
        description: `Service professionnel disponible à ${city}. Rapide et fiable.`,
        price_min: randomInt(5000, 50000),
        price_max: randomInt(50000, 200000),
        category: randomElement(serviceCategories),
        provider_name: `Prestataire ${randomInt(1000, 9999)}`,
        provider_location: `${city}, ${country}`,
        contact_email: `provider${randomInt(1000, 9999)}@oxcar.local`,
        contact_phone: `+225${randomInt(100000000, 799999999)}`,
        rating: randomInt(3, 5),
        availability: 'disponible',
        is_verified: Math.random() > 0.5,
        intervention_zone: `${city} et région`
      });
      createdListings.push({ type: 'Service', id: service.id, location: `${city}, ${country}` });
    }

    // Générer missions
    for (let i = 0; i < 2; i++) {
      const country = randomElement(countries);
      const city = randomElement(citiesByCountry[country]);

      const mission = await base44.entities.Mission.create({
        title: randomElement(missionNames),
        description: `Mission à accomplir à ${city}. Flexible sur les horaires.`,
        category: randomElement(missionCategories),
        location: `${city}, ${country}`,
        reward: randomInt(10000, 100000),
        required_skills: 'Rigorosité et ponctualité',
        duration_hours: randomInt(2, 8),
        deadline: new Date(Date.now() + randomInt(3, 30) * 24 * 60 * 60 * 1000).toISOString(),
        client_name: `Client ${randomInt(1000, 9999)}`,
        client_phone: `+225${randomInt(100000000, 799999999)}`,
        client_email: `client${randomInt(1000, 9999)}@oxcar.local`,
        status: 'available'
      });
      createdListings.push({ type: 'Mission', id: mission.id, location: `${city}, ${country}` });
    }

    // Générer opportunités
    for (let i = 0; i < 2; i++) {
      const country = randomElement(countries);
      const city = randomElement(citiesByCountry[country]);

      const opportunity = await base44.entities.Opportunity.create({
        title: randomElement(opportunityNames),
        description: `Opportunité commerciale majeure à ${city}. Partenaires sérieux bienvenus.`,
        category: randomElement(opportunityCategories),
        location: `${city}, ${country}`,
        budget_min: randomInt(1000000, 5000000),
        budget_max: randomInt(5000000, 50000000),
        type: Math.random() > 0.5 ? 'offer' : 'request',
        contact_name: `Opportunity ${randomInt(1000, 9999)}`,
        contact_email: `opp${randomInt(1000, 9999)}@oxcar.local`,
        contact_phone: `+225${randomInt(100000000, 799999999)}`,
        deadline: new Date(Date.now() + randomInt(7, 60) * 24 * 60 * 60 * 1000).toISOString(),
        status: 'active'
      });
      createdListings.push({ type: 'Opportunity', id: opportunity.id, location: `${city}, ${country}` });
    }

    return Response.json({
      success: true,
      created: createdListings.length,
      listings: createdListings,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error generating demo listings:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});