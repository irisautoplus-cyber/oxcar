import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { identity_image_url, selfie_image_url, full_name, phone, address, id_type } = await req.json();

    if (!identity_image_url || !selfie_image_url || !full_name || !phone || !address || !id_type) {
      return Response.json({ error: 'All fields required' }, { status: 400 });
    }

    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiKey) {
      return Response.json({ error: 'OpenAI API key not configured' }, { status: 500 });
    }

    // Étape 1: Vérifier le document d'identité
    const identityVerification = await verifyIdentityDocument(
      identity_image_url,
      id_type,
      openaiKey
    );

    if (!identityVerification.valid) {
      return Response.json({
        success: false,
        error: 'Document invalide ou non lisible',
        details: identityVerification.reason
      }, { status: 400 });
    }

    // Étape 2: Vérifier le selfie
    const selfieVerification = await verifySelfie(
      selfie_image_url,
      openaiKey
    );

    if (!selfieVerification.has_face) {
      return Response.json({
        success: false,
        error: 'Aucun visage détecté dans la photo',
        details: selfieVerification.reason
      }, { status: 400 });
    }

    // Étape 3: Vérifier la cohérence (même personne)
    const coherenceCheck = await checkCoherence(
      identity_image_url,
      selfie_image_url,
      full_name,
      openaiKey
    );

    if (!coherenceCheck.match) {
      return Response.json({
        success: false,
        error: 'La photo ne correspond pas au document',
        details: coherenceCheck.reason
      }, { status: 400 });
    }

    // Étape 4: Créer ou mettre à jour le KYC
    const existingKYC = await base44.entities.UserKYC.filter({ 
      user_email: user.email 
    });

    const kycData = {
      user_email: user.email,
      is_verified: true,
      full_name,
      phone,
      address,
      id_type,
      verified_date: new Date().toISOString()
    };

    let kyc;
    if (existingKYC && existingKYC.length > 0) {
      await base44.entities.UserKYC.update(existingKYC[0].id, kycData);
      kyc = existingKYC[0];
    } else {
      kyc = await base44.entities.UserKYC.create(kycData);
    }

    // Tracker l'événement
    await base44.analytics.track({
      eventName: 'kyc_verified',
      properties: {
        user_email: user.email,
        id_type,
        verified: true
      }
    });

    return Response.json({
      success: true,
      kyc_id: kyc.id,
      message: 'KYC vérification réussie',
      verified_date: kyc.verified_date
    });

  } catch (error) {
    console.error('KYC error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

// Vérifier le document d'identité
async function verifyIdentityDocument(imageUrl, idType, openaiKey) {
  const prompt = `Analyse cette image de document d'identité (${idType}) et vérifie:
1. Le document est-il lisible et valide?
2. La date d'expiration est-elle valide?
3. Les informations sont-elles claires?

Réponds en JSON: { "valid": true/false, "reason": "explication", "readable": true/false, "expired": true/false }`;

  const response = await callOpenAIVision(imageUrl, prompt, openaiKey);
  
  try {
    return JSON.parse(response);
  } catch {
    return { valid: false, reason: 'Erreur analyse document' };
  }
}

// Vérifier le selfie
async function verifySelfie(imageUrl, openaiKey) {
  const prompt = `Analyse cette photo (selfie) et vérifie:
1. Y a-t-il un visage humain clair?
2. La qualité est-elle acceptable?
3. Le visage est-il bien visible?

Réponds en JSON: { "has_face": true/false, "quality": "good"/"poor"/"acceptable", "reason": "explication" }`;

  const response = await callOpenAIVision(imageUrl, prompt, openaiKey);
  
  try {
    return JSON.parse(response);
  } catch {
    return { has_face: false, reason: 'Erreur analyse selfie' };
  }
}

// Vérifier la cohérence (même personne)
async function checkCoherence(identityUrl, selfieUrl, fullName, openaiKey) {
  const prompt = `Compare ces deux images:
1. Image 1: Document d'identité
2. Image 2: Selfie

Vérifie:
- Y a-t-il un visage sur le document?
- Y a-t-il un visage sur le selfie?
- Les deux visages semblent-ils être la même personne? (âge approximatif, traits, peau, etc.)

Réponds en JSON: { "match": true/false, "confidence": 0-100, "reason": "explication" }`;

  // Créer une requête avec deux images
  const response = await callOpenAIVisionMultiple(
    [identityUrl, selfieUrl],
    prompt,
    openaiKey
  );
  
  try {
    const result = JSON.parse(response);
    return result.confidence >= 70 ? { match: true } : { match: false, reason: 'Confiance insuffisante' };
  } catch {
    return { match: false, reason: 'Erreur vérification cohérence' };
  }
}

// Appeler OpenAI Vision API
async function callOpenAIVision(imageUrl, prompt, apiKey) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt
            },
            {
              type: 'image_url',
              image_url: {
                url: imageUrl
              }
            }
          ]
        }
      ],
      max_tokens: 300
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}

// Appeler OpenAI Vision avec plusieurs images
async function callOpenAIVisionMultiple(imageUrls, prompt, apiKey) {
  const content = [
    {
      type: 'text',
      text: prompt
    }
  ];

  imageUrls.forEach(url => {
    content.push({
      type: 'image_url',
      image_url: { url }
    });
  });

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content
        }
      ],
      max_tokens: 300
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}