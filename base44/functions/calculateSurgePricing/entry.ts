import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { distance_km, duration_minutes, vehicle_type } = await req.json();

    if (!vehicle_type) {
      return Response.json({ error: 'vehicle_type required' }, { status: 400 });
    }

    // Récupère les demandes actives (en attente ou acceptées)
    const activeRequests = await base44.asServiceRole.entities.TaxiRequest.filter({
      status: 'en_attente'
    });

    // Calcule le coefficient de surge
    const demandCount = activeRequests.length;
    let surgeMultiplier = 1.0;
    
    if (demandCount > 50) surgeMultiplier = 2.5;      // 50+ = 2.5x
    else if (demandCount > 30) surgeMultiplier = 2.0; // 30-50 = 2.0x
    else if (demandCount > 15) surgeMultiplier = 1.5; // 15-30 = 1.5x
    else if (demandCount > 5) surgeMultiplier = 1.2;  // 5-15 = 1.2x
    // else: 1.0x (normal)

    // Récupère tarification de base
    const pricing = await base44.asServiceRole.entities.TransportPricing.filter({
      vehicle_type,
      is_active: true,
    });

    if (!pricing || pricing.length === 0) {
      return Response.json({ error: `No pricing for ${vehicle_type}` }, { status: 404 });
    }

    const rate = pricing[0];

    // Calcul avec surge
    const kmCost = (distance_km || 0) * rate.cost_per_km;
    const timeCost = (duration_minutes || 0) * rate.cost_per_minute;
    const baseCost = rate.base_cost + kmCost + timeCost;
    const surgedCost = Math.max(baseCost * surgeMultiplier, rate.minimum_cost);

    return Response.json({
      demand_count: demandCount,
      surge_multiplier: surgeMultiplier,
      base_cost: Math.round(baseCost),
      surged_cost: Math.round(surgedCost),
      savings: surgeMultiplier === 1.0 ? 0 : Math.round(baseCost * (surgeMultiplier - 1)),
      breakdown: {
        km_cost: kmCost,
        time_cost: timeCost,
        base: rate.base_cost,
      }
    });
  } catch (error) {
    console.error('Surge pricing error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});