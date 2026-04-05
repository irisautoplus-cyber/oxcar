import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Admin-only: modération des avis
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { review_id, action } = await req.json();

    if (!review_id || !['approve', 'reject'].includes(action)) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }

    const review = await base44.entities.Review.list().then(reviews =>
      reviews.find(r => r.id === review_id)
    );

    if (!review) {
      return Response.json({ error: 'Review not found' }, { status: 404 });
    }

    // Mettre à jour le statut
    await base44.entities.Review.update(review_id, {
      status: action === 'approve' ? 'approved' : 'rejected',
    });

    // Envoyer notification au reviewer
    if (action === 'approve') {
      await base44.integrations.Core.SendEmail({
        to: review.reviewer_email,
        subject: `Votre avis a été publié - ${review.item_name}`,
        body: `Merci! Votre avis a été approuvé et publié sur le profil de "${review.item_name}".`,
      });
    }

    return Response.json({ 
      success: true, 
      message: `Review ${action}d successfully` 
    });
  } catch (error) {
    console.error('Error moderating review:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});