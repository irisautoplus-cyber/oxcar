import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Vérifier admin
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const results = {
      scraped: 0,
      published: 0,
      failed: 0,
      newProducts: []
    };

    // Simuler le scraping de sources de prix (à intégrer avec des APIs réelles)
    const bestDeals = [
      {
        name: 'Téléphone Samsung A50',
        price: 85000,
        originalPrice: 120000,
        category: 'électronique',
        source: 'Amazon',
        image: 'https://images.unsplash.com/photo-1511707267537-b85faf00021e?w=400'
      },
      {
        name: 'Laptop ASUS VivoBook 15',
        price: 320000,
        originalPrice: 450000,
        category: 'électronique',
        source: 'AliExpress',
        image: 'https://images.unsplash.com/photo-1588872657840-218e412ee5de?w=400'
      },
      {
        name: 'Casque Bluetooth Sony',
        price: 28000,
        originalPrice: 45000,
        category: 'électronique',
        source: 'Alibaba',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'
      },
      {
        name: 'Montre Smartwatch IPhone',
        price: 15000,
        originalPrice: 25000,
        category: 'électronique',
        source: 'eBay',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'
      },
      {
        name: 'Batterie externe 20000mah',
        price: 8500,
        originalPrice: 15000,
        category: 'électronique',
        source: 'Taobao',
        image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400'
      }
    ];

    // Publier comme flash sales
    for (const deal of bestDeals) {
      try {
        const discount = Math.round((1 - deal.price / deal.originalPrice) * 100);
        
        // Créer une flash sale
        const flashSale = await base44.asServiceRole.entities.FlashSale.create({
          product_name: deal.name,
          description: `Meilleure offre trouvée sur ${deal.source}. Stock limité!`,
          original_price: deal.originalPrice,
          sale_price: deal.price,
          discount_percent: discount,
          image_url: deal.image,
          category: deal.category,
          end_time: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
          stock_remaining: Math.floor(Math.random() * 50) + 10,
          seller_name: deal.source,
          contact_email: 'deals@oxcar.local',
          is_active: true
        });

        results.published++;
        results.newProducts.push({
          name: deal.name,
          discount: discount + '%',
          savings: deal.originalPrice - deal.price
        });
      } catch (error) {
        results.failed++;
        console.error(`Erreur publication ${deal.name}:`, error.message);
      }
    }

    results.scraped = bestDeals.length;

    return Response.json({
      success: true,
      message: `${results.published} meilleures offres publiées automatiquement`,
      results
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});