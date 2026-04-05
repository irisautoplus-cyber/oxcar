import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { message_id, sender_email } = await req.json();

    // Récupérer le message
    const message = await base44.asServiceRole.entities.ChatMessage.get(message_id);
    if (!message) {
      return Response.json({ error: 'Message not found' }, { status: 404 });
    }

    // Vérifier le contenu avec IA
    const moderation = await base44.integrations.Core.InvokeLLM({
      prompt: `Analyze this message for ethical violations. Check for: violence, spam, harassment, fraud, hate speech, illegal content, sexual content, or scams. Message: "${message.content}". Respond with JSON: {is_violation: boolean, reason: string, severity: 'low'|'medium'|'high'}`,
      response_json_schema: {
        type: "object",
        properties: {
          is_violation: { type: "boolean" },
          reason: { type: "string" },
          severity: { type: "string", enum: ["low", "medium", "high"] }
        }
      }
    });

    if (!moderation.is_violation) {
      return Response.json({ action: 'approved', message: 'Message approved' });
    }

    // Supprimer le message
    await base44.asServiceRole.entities.ChatMessage.delete(message_id);

    // Compter les violations de l'utilisateur
    const userMessages = await base44.asServiceRole.entities.ChatMessage.filter({
      sender_email: sender_email,
      is_flagged: true
    });

    const violationCount = userMessages.length + 1;

    // Bloquer l'utilisateur si trop de violations
    if (violationCount >= 3 || moderation.severity === 'high') {
      const blockedUser = await base44.asServiceRole.entities.BlockedUser.filter({
        user_email: sender_email
      });

      if (blockedUser.length === 0) {
        await base44.asServiceRole.entities.BlockedUser.create({
          user_email: sender_email,
          reason: moderation.reason,
          violation_count: violationCount,
          is_permanent: moderation.severity === 'high',
          unblock_date: moderation.severity !== 'high' ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : null,
          admin_notes: `Auto-blocked after ${violationCount} violations. Severity: ${moderation.severity}`
        });

        // Envoyer notification à l'admin
        await base44.integrations.Core.SendEmail({
          to: 'admin@oxcar.app',
          subject: `[MODÉRATION] Utilisateur bloqué: ${sender_email}`,
          body: `L'utilisateur ${sender_email} a été automatiquement bloqué après ${violationCount} violations éthiques.\n\nRaison: ${moderation.reason}\nSévérité: ${moderation.severity}`
        });
      } else {
        await base44.asServiceRole.entities.BlockedUser.update(blockedUser[0].id, {
          violation_count: violationCount
        });
      }

      return Response.json({
        action: 'blocked',
        reason: moderation.reason,
        severity: moderation.severity,
        message: 'User blocked after multiple violations'
      });
    }

    return Response.json({
      action: 'deleted',
      reason: moderation.reason,
      severity: moderation.severity,
      violations: violationCount
    });
  } catch (error) {
    console.error('Moderation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});