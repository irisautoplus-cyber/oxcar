import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { vehicle_type, distance_km, duration_minutes } = await req.json();

    if (!vehicle_type || distance_km === undefined || duration_minutes === undefined) {
      return Response.json({ 
        error: 'Paramètres manquants: vehicle_type, distance_km, duration_minutes' 
      }, { status: 400 });
    }

    // Récupère la tarification pour ce type de véhicule
    const pricing = await base44.asServiceRole.entities.TransportPricing.filter({
      vehicle_type,
      is_active: true,
    });

    if (!pricing || pricing.length === 0) {
      return Response.json({ 
        error: `Pas de tarification pour ${vehicle_type}` 
      }, { status: 404 });
    }

    const p = pricing[0];

    // Calcul: (base + km*cost_per_km + minutes*cost_per_minute) >= minimum
    const kmCost = distance_km * p.cost_per_km;
    const timeCost = duration_minutes * p.cost_per_minute;
    const totalCost = Math.max(p.base_cost + kmCost + timeCost, p.minimum_cost);

    return Response.json({
      vehicle_type,
      distance_km,
      duration_minutes,
      base_cost: p.base_cost,
      km_cost: kmCost,
      time_cost: timeCost,
      total_cost: Math.round(totalCost), // Arrondi entier
      breakdown: {
        base: p.base_cost,
        per_km: kmCost,
        per_minute: timeCost,
      }
    });
  } catch (error) {
    console.error('Cost calculation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});