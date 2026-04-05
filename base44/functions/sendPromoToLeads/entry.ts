import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Vérifier admin
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Récupérer tous les leads et utilisateurs
    const leads = await base44.asServiceRole.entities.Lead.list('-created_date', 1000);
    const flashSales = await base44.asServiceRole.entities.FlashSale.filter({ is_active: true }, '-created_date', 10);
    const opportunities = await base44.asServiceRole.entities.Opportunity.list('-created_date', 10);

    const results = {
      emailsSent: 0,
      emailsFailed: 0,
      errors: []
    };

    // Préparer le contenu du message
    const flashSalesHTML = flashSales.map(sale => `
      <div style="margin: 15px 0; padding: 10px; border-left: 4px solid #ff9800; background: #fff3e0;">
        <strong>${sale.product_name}</strong> - ${sale.discount_percent}% OFF<br/>
        <s>${sale.original_price} FCFA</s> → <span style="color: #ff9800; font-weight: bold;">${sale.sale_price} FCFA</span><br/>
        <small>Stock: ${sale.stock_remaining} unités</small>
      </div>
    `).join('');

    const opportunitiesHTML = opportunities.map(opp => `
      <div style="margin: 15px 0; padding: 10px; border-left: 4px solid #4caf50; background: #f1f8e9;">
        <strong>${opp.title}</strong><br/>
        <small>${opp.description}</small><br/>
        Budget: ${opp.budget || 'N/A'} FCFA
      </div>
    `).join('');

    const emailBody = `
      <h2 style="color: #ff9800;">🎉 Promos, Ventes Flash & Opportunités Exclusives!</h2>
      
      <h3 style="color: #ff9800; margin-top: 30px;">⚡ Ventes Flash Actives</h3>
      ${flashSalesHTML || '<p>Aucune vente flash actuellement</p>'}
      
      <h3 style="color: #4caf50; margin-top: 30px;">💡 Opportunités d\'affaires</h3>
      ${opportunitiesHTML || '<p>Aucune opportunité actuellement</p>'}
      
      <p style="margin-top: 30px; color: #666;">
        Connectez-vous à <strong>OXCAR</strong> pour explorer toutes les offres et participer!
      </p>
    `;

    // Envoyer emails à chaque lead
    for (const lead of leads) {
      try {
        await base44.integrations.Core.SendEmail({
          to: lead.email,
          subject: '🎉 Promos Exclusives & Ventes Flash - OXCAR',
          body: emailBody,
          from_name: 'OXCAR'
        });
        results.emailsSent++;
      } catch (error) {
        results.emailsFailed++;
        results.errors.push({
          email: lead.email,
          error: error.message
        });
      }
    }

    return Response.json({
      success: true,
      message: `Emails envoyés: ${results.emailsSent}/${leads.length}`,
      results,
      promoStats: {
        flashSalesCount: flashSales.length,
        opportunitiesCount: opportunities.length
      }
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});