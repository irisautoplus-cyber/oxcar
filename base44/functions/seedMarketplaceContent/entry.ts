import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

const marketplaceData = {
  products: [
    { name: 'Iphone 15 Pro Max', category: 'électronique', price: 850000, description: 'Neuf, scellé, garantie 2 ans', location: 'Abidjan' },
    { name: 'Samsung Galaxy S24', category: 'électronique', price: 650000, description: 'État neuf avec accessoires', location: 'Dakar' },
    { name: 'Laptop ASUS 16GB RAM', category: 'électronique', price: 450000, description: 'Processeur dernier génération', location: 'Douala' },
    { name: 'Robe Ankara Premium', category: 'mode', price: 45000, description: 'Tissu de qualité, couture à la main', location: 'Abidjan' },
    { name: 'Costume complet 3 pièces', category: 'mode', price: 95000, description: 'Laine 100%, parfait état', location: 'Dakar' },
    { name: 'Chaussures Nike Air Max', category: 'mode', price: 125000, description: 'Authentic, taille 42', location: 'Yaoundé' },
    { name: 'Sac à main cuir véritable', category: 'mode', price: 65000, description: 'Marque italienne, neuf', location: 'Cotonou' },
    { name: 'Riz Basmati 25kg', category: 'alimentation', price: 28000, description: 'Qualité premium, bien conservé', location: 'Bamako' },
    { name: 'Tomates fraîches biologiques', category: 'alimentation', price: 8000, description: 'Récoltées aujourd\'hui', location: 'Abidjan' },
    { name: 'Miel naturel 5L', category: 'alimentation', price: 35000, description: 'Pur miel sans additifs', location: 'Ouagadougou' },
    { name: 'Café moulu premium', category: 'alimentation', price: 12000, description: 'Grains torréfiés artisanalement', location: 'Accra' },
    { name: 'Peinture blanche 20L', category: 'maison', price: 45000, description: 'Intérieur, finition mate', location: 'Abidjan' },
    { name: 'Carrelage porcelaine 60x60', category: 'maison', price: 8500, description: 'Par m², texture naturelle', location: 'Douala' },
    { name: 'Lit king size bois massif', category: 'maison', price: 250000, description: 'Fabrication artisanale', location: 'Dakar' },
    { name: 'Réfrigérateur Samsung 400L', category: 'maison', price: 450000, description: 'Classe énergétique A++', location: 'Abidjan' },
    { name: 'Crème hydratante naturelle', category: 'beauté', price: 15000, description: '100% ingrédients naturels', location: 'Cotonou' },
    { name: 'Huile argan biologique', category: 'beauté', price: 22000, description: 'Pour peau et cheveux', location: 'Marrakech region' },
    { name: 'Vélo de route Decathlon', category: 'sport', price: 95000, description: 'Léger et rapide', location: 'Abidjan' },
    { name: 'Haltères ajustables 20kg', category: 'sport', price: 35000, description: 'Qualité gym', location: 'Dakar' },
  ],
  services: [
    { name: 'Plomberie d\'urgence', category: 'plomberie', price_min: 10000, price_max: 50000, description: 'Intervention rapide 24/7', location: 'Abidjan' },
    { name: 'Installation électrique complète', category: 'électricité', price_min: 50000, price_max: 200000, description: 'Conforme aux normes', location: 'Dakar' },
    { name: 'Maçonnerie générale', category: 'maçonnerie', price_min: 100000, price_max: 500000, description: 'Travaux résidentiels et commerciaux', location: 'Douala' },
    { name: 'Menuiserie sur mesure', category: 'menuiserie', price_min: 75000, price_max: 300000, description: 'Mobilier design', location: 'Abidjan' },
    { name: 'Peinture intérieure/extérieure', category: 'peinture', price_min: 25000, price_max: 150000, description: 'Finition professionnelle', location: 'Yaoundé' },
    { name: 'Réparation climatiseur', category: 'climatisation', price_min: 20000, price_max: 80000, description: 'Entretien et dépannage', location: 'Cotonou' },
    { name: 'Couture et retouche vêtements', category: 'couture_mode', price_min: 5000, price_max: 50000, description: 'Travail rapide et soigné', location: 'Abidjan' },
    { name: 'Coiffure homme et femme', category: 'coiffure', price_min: 3000, price_max: 15000, description: 'Styles modernes', location: 'Dakar' },
    { name: 'Massage thérapeutique', category: 'massage', price_min: 15000, price_max: 50000, description: 'Relaxation et bien-être', location: 'Bamako' },
    { name: 'Nettoyage professionnel', category: 'ménage_nettoyage', price_min: 20000, price_max: 100000, description: 'Écologique et efficace', location: 'Accra' },
    { name: 'Dépannage informatique', category: 'informatique_réparation', price_min: 10000, price_max: 75000, description: 'PC, imprimante, routeur', location: 'Abidjan' },
    { name: 'Développement website', category: 'développement_web', price_min: 500000, price_max: 2000000, description: 'Sites modernes et rapides', location: 'Dakar' },
    { name: 'Service de livraison express', category: 'livraison', price_min: 5000, price_max: 30000, description: 'Même jour possible', location: 'Douala' },
    { name: 'Restaurant - Plats à emporter', category: 'restaurant', price_min: 3500, price_max: 12000, description: 'Cuisine ivoirienne traditionnelle', location: 'Abidjan' },
  ],
  missions: [
    { title: 'Nettoyage appartement 3 pièces', category: 'ménage', reward: 35000, duration: 3, location: 'Abidjan' },
    { title: 'Courses supermarché et livraison', category: 'courses', reward: 15000, duration: 2, location: 'Dakar' },
    { title: 'Aide déménagement petit studio', category: 'déménagement', reward: 50000, duration: 4, location: 'Douala' },
    { title: 'Réparation chaise et table', category: 'bricolage', reward: 25000, duration: 2, location: 'Abidjan' },
    { title: 'Garde enfant après-école', category: 'babysitting', reward: 20000, duration: 2, location: 'Yaoundé' },
    { title: 'Entretien jardin et pelouse', category: 'jardinage', reward: 40000, duration: 3, location: 'Cotonou' },
    { title: 'Installation logiciel Windows', category: 'informatique', reward: 12000, duration: 1, location: 'Abidjan' },
    { title: 'Livraison de colis urgent', category: 'livraison', reward: 8000, duration: 1, location: 'Bamako' },
    { title: 'Aide remplissage documents administratifs', category: 'aide_administrative', reward: 18000, duration: 2, location: 'Accra' },
    { title: 'Tutoring mathématiques lycée', category: 'autre', reward: 25000, duration: 2, location: 'Abidjan' },
  ],
  opportunities: [
    { title: 'Distributeur produits électroniques cherche fournisseur', category: 'import_export', budget_min: 5000000, budget_max: 50000000, type: 'request', location: 'Abidjan' },
    { title: 'Usine textile propose exportation vêtements', category: 'distribution', budget_min: 10000000, budget_max: 100000000, type: 'offer', location: 'Dakar' },
    { title: 'Partenariat agriculture café arabica', category: 'agriculture', budget_min: 2000000, budget_max: 20000000, type: 'request', location: 'Douala' },
    { title: 'Fourniture matériaux construction B2B', category: 'fabrication', budget_min: 3000000, budget_max: 30000000, type: 'offer', location: 'Yaoundé' },
    { title: 'Agence logistique cherche partenaire régional', category: 'services_b2b', budget_min: 4000000, budget_max: 25000000, type: 'request', location: 'Cotonou' },
    { title: 'Franchise restauration rapide disponible', category: 'services_b2b', budget_min: 15000000, budget_max: 75000000, type: 'offer', location: 'Abidjan' },
    { title: 'Développeur cherche startup tech à rejoindre', category: 'technologie', budget_min: 0, budget_max: 5000000, type: 'request', location: 'Dakar' },
    { title: 'Plateforme e-commerce recrute vendeurs', category: 'technologie', budget_min: 1000000, budget_max: 10000000, type: 'offer', location: 'Bamako' },
  ]
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Admin check
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const results = { products: 0, services: 0, missions: 0, opportunities: 0 };

    // Créer produits
    for (const p of marketplaceData.products) {
      await base44.entities.Product.create({
        name: p.name,
        description: p.description,
        price: p.price,
        category: p.category,
        seller_name: `Vendeur ${Math.random().toString(36).substring(7)}`,
        seller_location: p.location,
        contact_email: `seller${Math.random().toString(36).substring(7)}@oxcar.local`,
        rating: Math.random() * 2 + 3,
        stock: Math.floor(Math.random() * 15) + 1,
        delivery_available: Math.random() > 0.4
      });
      results.products++;
    }

    // Créer services
    for (const s of marketplaceData.services) {
      await base44.entities.Service.create({
        name: s.name,
        description: s.description,
        price_min: s.price_min,
        price_max: s.price_max,
        category: s.category,
        provider_name: `Prestataire ${Math.random().toString(36).substring(7)}`,
        provider_location: s.location,
        contact_email: `provider${Math.random().toString(36).substring(7)}@oxcar.local`,
        contact_phone: `+225${Math.floor(Math.random() * 9000000000) + 100000000}`,
        rating: Math.random() * 2 + 3,
        availability: 'disponible',
        is_verified: Math.random() > 0.5
      });
      results.services++;
    }

    // Créer missions
    for (const m of marketplaceData.missions) {
      await base44.entities.Mission.create({
        title: m.title,
        description: `Mission à ${m.location}. Flexible et simple.`,
        category: m.category,
        location: m.location,
        reward: m.reward,
        duration_hours: m.duration,
        deadline: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000 + 3 * 24 * 60 * 60 * 1000).toISOString(),
        client_name: `Client ${Math.random().toString(36).substring(7)}`,
        client_email: `client${Math.random().toString(36).substring(7)}@oxcar.local`,
        client_phone: `+225${Math.floor(Math.random() * 9000000000) + 100000000}`,
        status: 'available',
        required_skills: 'Rigueur et ponctualité'
      });
      results.missions++;
    }

    // Créer opportunités
    for (const o of marketplaceData.opportunities) {
      await base44.entities.Opportunity.create({
        title: o.title,
        description: `Opportunité commerciale à ${o.location}. Partenaires sérieux bienvenue.`,
        category: o.category,
        location: o.location,
        budget_min: o.budget_min,
        budget_max: o.budget_max,
        type: o.type,
        contact_name: `Contact ${Math.random().toString(36).substring(7)}`,
        contact_email: `opp${Math.random().toString(36).substring(7)}@oxcar.local`,
        contact_phone: `+225${Math.floor(Math.random() * 9000000000) + 100000000}`,
        deadline: new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000 + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'active'
      });
      results.opportunities++;
    }

    return Response.json({
      success: true,
      message: 'Contenu marketplace créé avec succès',
      results,
      total: Object.values(results).reduce((a, b) => a + b, 0)
    });
  } catch (error) {
    console.error('Error seeding marketplace:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});