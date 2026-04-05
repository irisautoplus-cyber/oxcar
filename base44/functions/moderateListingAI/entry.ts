import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { listing_type, listing_id } = await req.json();

    if (!listing_type || !listing_id) {
      return Response.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Récupérer l'annonce selon le type
    let listing;
    if (listing_type === 'product') {
      const products = await base44.asServiceRole.entities.Product.filter(
        { id: listing_id },
        '-created_date',
        1
      );
      listing = products?.[0];
    } else if (listing_type === 'service') {
      const services = await base44.asServiceRole.entities.Service.filter(
        { id: listing_id },
        '-created_date',
        1
      );
      listing = services?.[0];
    } else if (listing_type === 'opportunity') {
      const opportunities = await base44.asServiceRole.entities.Opportunity.filter(
        { id: listing_id },
        '-created_date',
        1
      );
      listing = opportunities?.[0];
    }

    if (!listing) {
      return Response.json({ error: 'Listing not found' }, { status: 404 });
    }

    // Analyser avec l'IA
    const analysis = await base44.integrations.Core.InvokeLLM({
      prompt: `Analysez cette annonce ${listing_type} pour détecter les violations de politique:

Titre: "${listing.name || listing.title}"
Description: "${listing.description || ''}"
Prix: ${listing.price || listing.budget || 'N/A'}
Catégorie: ${listing.category || 'N/A'}

Vérifiez:
- Contenu interdit (violence, harcèlement, discrimination)
- Escroquerie ou arnaque potentielle
- Contenu dupliqué/spam
- Contenu offensant ou inapproprié
- Données personnelles exposées

Répondez en JSON:
{
  "is_violation": boolean,
  "violation_type": "fraud|harassment|inappropriate|spam|duplicate|data_exposure|none",
  "risk_level": "low|medium|high|critical",
  "reason": "explication courte",
  "should_delete": boolean,
  "should_warn_seller": boolean
}`,
      response_json_schema: {
        type: 'object',
        properties: {
          is_violation: { type: 'boolean' },
          violation_type: { type: 'string' },
          risk_level: { type: 'string' },
          reason: { type: 'string' },
          should_delete: { type: 'boolean' },
          should_warn_seller: { type: 'boolean' }
        }
      }
    });

    let result = { moderated: false, action: 'none' };

    if (analysis.is_violation) {
      result.moderated = true;

      // Supprimer ou signaler selon la sévérité
      if (analysis.should_delete || analysis.risk_level === 'critical') {
        if (listing_type === 'product') {
          await base44.asServiceRole.entities.Product.delete(listing_id);
        } else if (listing_type === 'service') {
          await base44.asServiceRole.entities.Service.delete(listing_id);
        } else {
          await base44.asServiceRole.entities.Opportunity.delete(listing_id);
        }
        result.action = 'deleted';
      } else {
        // Signaler l'annonce pour révision manuelle
        const modFlag = await base44.asServiceRole.entities.Review.create({
          listing_id,
          listing_type,
          violation_type: analysis.violation_type,
          risk_level: analysis.risk_level,
          reason: analysis.reason,
          is_flagged: true,
          status: 'pending_review'
        }).catch(() => null);
        result.action = 'flagged';
      }

      // Avertir le vendeur
      if (analysis.should_warn_seller) {
        const sellerEmail = listing.contact_email || listing.provider_contact || listing.contact_email;
        if (sellerEmail) {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: sellerEmail,
            subject: `⚠️ Avertissement - Votre annonce ne respecte pas nos règles`,
            body: `Bonjour,\n\nVotre annonce "${listing.name || listing.title}" a été examinée et contient du contenu qui ne respecte pas nos politiques.\n\nRaison: ${analysis.reason}\n\nVeuillez corriger votre annonce ou elle sera supprimée.\n\nCordialement,\nOXCAR Modération`
          });
        }
      }

      // Notifier l'admin
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: 'admin@oxcar.local',
        subject: `⚠️ Annonce modérée - ${analysis.risk_level.toUpperCase()} - ${listing_type}`,
        body: `Annonce ID: ${listing_id}
Type: ${listing_type}
Titre: ${listing.name || listing.title}
Violation: ${analysis.violation_type}
Risque: ${analysis.risk_level}
Raison: ${analysis.reason}
Action: ${result.action}`
      });
    }

    return Response.json({
      listing_id,
      listing_type,
      analysis,
      ...result
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});