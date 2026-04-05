import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { announcement_type, category, location, price } = await req.json();

    if (!announcement_type || !category) {
      return Response.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Récupérer les alertes actives correspondantes
    const alerts = await base44.asServiceRole.entities.SearchAlert.filter({
      is_active: true,
      announcement_type: announcement_type,
      category: category
    }, '-created_date', 500);

    // Filtrer par localisation et prix
    const matchingAlerts = alerts.filter(alert => {
      const locationMatch = !alert.location || location?.toLowerCase().includes(alert.location.toLowerCase());
      const priceMatch = !price || (price >= alert.price_min && price <= alert.price_max);
      return locationMatch && priceMatch;
    });

    // Envoyer emails pour les alertes "immediate"
    const immediateAlerts = matchingAlerts.filter(a => a.frequency === 'immediate');
    
    for (const alert of immediateAlerts) {
      // Récupérer les détails de l'annonce
      let announcementData = null;
      if (announcement_type === 'product') {
        const products = await base44.asServiceRole.entities.Product.filter({ id: announcement_type }, '-created_date', 1);
        announcementData = products?.[0];
      }

      if (announcementData) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: alert.user_email,
          subject: `🔔 ${announcementData.name} correspond à votre alerte "${alert.alert_name}"`,
          body: `Bonjour,\n\nUne nouvelle annonce correspond à vos critères de recherche!\n\nProduit: ${announcementData.name}\nPrix: ${announcementData.price} FCFA\nCatégorie: ${announcementData.category}\n\nLien: https://oxcar.local/marketplace\n\nCordialement,\nOXCAR`,
          from_name: 'OXCAR'
        });

        // Mettre à jour la date de notification
        await base44.asServiceRole.entities.SearchAlert.update(alert.id, {
          last_notification_date: new Date().toISOString(),
          notification_count: (alert.notification_count || 0) + 1
        });
      }
    }

    return Response.json({ 
      matched_alerts: matchingAlerts.length,
      immediate_sent: immediateAlerts.length
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});