import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { review_id } = await req.json();

    if (!review_id) {
      return Response.json({ error: 'Missing review_id' }, { status: 400 });
    }

    // Récupérer l'avis
    const reviews = await base44.asServiceRole.entities.Review.filter(
      { id: review_id },
      '-created_date',
      1
    );
    
    if (!reviews || reviews.length === 0) {
      return Response.json({ error: 'Review not found' }, { status: 404 });
    }

    const review = reviews[0];

    // Analyser avec l'IA
    const analysis = await base44.integrations.Core.InvokeLLM({
      prompt: `Analysez cet avis pour détecter les violations de politique (spam, harcèlement, contenu offensant, escroquerie, faux avis):
      
Avis: "${review.comment}"
Note: ${review.rating}/5

Répondez en JSON avec:
{
  "is_violation": boolean,
  "violation_type": "spam|harassment|fraud|fake_review|offensive|none",
  "severity": "low|medium|high",
  "reason": "explication courte",
  "should_delete": boolean,
  "should_flag_user": boolean
}`,
      response_json_schema: {
        type: 'object',
        properties: {
          is_violation: { type: 'boolean' },
          violation_type: { type: 'string' },
          severity: { type: 'string' },
          reason: { type: 'string' },
          should_delete: { type: 'boolean' },
          should_flag_user: { type: 'boolean' }
        }
      }
    });

    let result = { moderated: false, action: 'none' };

    // Appliquer les actions
    if (analysis.is_violation) {
      result.moderated = true;

      // Marquer l'avis si violation
      if (analysis.should_delete) {
        await base44.asServiceRole.entities.Review.update(review.id, {
          is_approved: false,
          moderation_reason: analysis.reason,
          violation_type: analysis.violation_type
        });
        result.action = 'deleted';
      } else {
        await base44.asServiceRole.entities.Review.update(review.id, {
          is_flagged: true,
          moderation_reason: analysis.reason,
          violation_type: analysis.violation_type
        });
        result.action = 'flagged';
      }

      // Bloquer l'utilisateur si nécessaire
      if (analysis.should_flag_user && analysis.severity === 'high') {
        const existing = await base44.asServiceRole.entities.BlockedUser.filter(
          { user_email: review.rater_email },
          '-created_date',
          1
        );

        if (!existing || existing.length === 0) {
          await base44.asServiceRole.entities.BlockedUser.create({
            user_email: review.rater_email,
            reason: analysis.violation_type,
            violation_count: 1,
            is_permanent: false,
            unblock_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            admin_notes: `Auto-bloqué pour violation d'avis: ${analysis.reason}`
          });
          result.action = 'user_blocked';
        }
      }

      // Notifier l'admin
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: 'admin@oxcar.local',
        subject: `⚠️ Avis modéré automatiquement - ${analysis.severity.toUpperCase()}`,
        body: `Avis ID: ${review.id}
Utilisateur: ${review.rater_email}
Violation: ${analysis.violation_type}
Sévérité: ${analysis.severity}
Raison: ${analysis.reason}
Action: ${result.action}`
      });
    }

    return Response.json({
      review_id,
      analysis,
      ...result
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});