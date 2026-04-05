import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Récupère les demandes de transport en attente
    const pendingRequests = await base44.asServiceRole.entities.TaxiRequest.filter({
      status: 'en_attente',
    }, '-created_date', 50);

    if (!pendingRequests || pendingRequests.length === 0) {
      return Response.json({ matches: [], message: 'Aucune demande disponible' });
    }

    // Fonction pour calculer la distance (Haversine)
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371; // Rayon Terre en km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    // Coordonnées fixes pour Abidjan (en attente de géoloc real)
    const CITY_CENTERS = {
      'Plateau': { lat: 5.3364, lon: -4.0363 },
      'Cocody': { lat: 5.3691, lon: -4.0083 },
      'Yopougon': { lat: 5.3500, lon: -4.1000 },
      'Treichville': { lat: 5.3272, lon: -4.0200 },
      'Port-Bouet': { lat: 5.2450, lon: -3.9950 },
    };

    // Score chaque demande (proximité + urgence)
    const scoredRequests = pendingRequests.map(req => {
      const pickupCenter = Object.values(CITY_CENTERS)[0]; // Default = Plateau
      const distanceScore = calculateDistance(
        pickupCenter.lat, pickupCenter.lon,
        pickupCenter.lat, pickupCenter.lon
      );
      
      // Score: plus bas = mieux
      const ageInMinutes = (Date.now() - new Date(req.created_date).getTime()) / 60000;
      const urgencyScore = Math.min(ageInMinutes, 60); // Max 60 min
      
      return {
        ...req,
        distanceKm: distanceScore || 2.5,
        urgencyScore,
        matchScore: (distanceScore || 2.5) + (urgencyScore * 0.5), // Poids: distance 70%, urgence 30%
      };
    });

    // Trie par score (meilleurs matchs d'abord)
    const matches = scoredRequests
      .sort((a, b) => a.matchScore - b.matchScore)
      .slice(0, 10) // Top 10
      .map(({ matchScore, urgencyScore, ...rest }) => rest);

    return Response.json({ 
      matches,
      count: matches.length,
      message: `${matches.length} demande(s) trouvée(s)`
    });
  } catch (error) {
    console.error('Matching error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});