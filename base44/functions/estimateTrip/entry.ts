import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pickup_address, dropoff_address, vehicle_type } = await req.json();

    if (!pickup_address || !dropoff_address) {
      return Response.json({ error: 'Addresses required' }, { status: 400 });
    }

    // Simple estimation based on vehicle type and distance
    // In production, use a real routing API (Google Maps, Mapbox, OSRM)
    // Fetch tarification dynamique
    const pricing = await base44.asServiceRole.entities.TransportPricing.filter({
      vehicle_type,
      is_active: true,
    });

    if (!pricing || pricing.length === 0) {
      return Response.json({ error: `Pas de tarification pour ${vehicle_type}` }, { status: 404 });
    }

    const rate = pricing[0];

    // Simulate distance calculation (in real app, use geocoding)
    const estimatedDistance = Math.random() * 15 + 2; // 2-17 km
    const estimatedDuration = Math.ceil(estimatedDistance / 1.2); // ~1.2 km/min average

    // Calcul coût: base + (km * cost_per_km) + (minutes * cost_per_minute)
    const kmCost = estimatedDistance * rate.cost_per_km;
    const timeCost = estimatedDuration * rate.cost_per_minute;
    const estimatedCost = Math.max(rate.base_cost + kmCost + timeCost, rate.minimum_cost);

    return Response.json({
      distance: parseFloat(estimatedDistance.toFixed(1)),
      duration: estimatedDuration,
      cost: Math.round(estimatedCost),
      breakdown: {
        base: rate.base_cost,
        per_km: kmCost,
        per_minute: timeCost,
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});