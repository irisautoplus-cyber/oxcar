import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Navigation, Clock, Zap, TrendingDown, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function RealTimePricingCalculator({ 
  pickupAddress, 
  dropoffAddress, 
  vehicleType,
  onPriceUpdate 
}) {
  const [estimation, setEstimation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!pickupAddress || !dropoffAddress || !vehicleType) return;

    const calculatePrice = async () => {
      setLoading(true);
      setError(null);

      try {
        // Étape 1: Estimation distance/temps
        const tripRes = await base44.functions.invoke('estimateTrip', {
          pickup_address: pickupAddress,
          dropoff_address: dropoffAddress,
          vehicle_type: vehicleType,
        });

        if (!tripRes.data) throw new Error('Erreur estimation');

        // Étape 2: Calcul surge pricing
        const surgeRes = await base44.functions.invoke('calculateSurgePricing', {
          distance_km: tripRes.data.distance,
          duration_minutes: tripRes.data.duration,
          vehicle_type: vehicleType,
        });

        if (!surgeRes.data) throw new Error('Erreur tarification');

        const combined = {
          distance: tripRes.data.distance,
          duration: tripRes.data.duration,
          baseCost: surgeRes.data.base_cost,
          surgedCost: surgeRes.data.surged_cost,
          surgeMultiplier: surgeRes.data.surge_multiplier,
          demandCount: surgeRes.data.demand_count,
          breakdown: {
            distance: tripRes.data.breakdown,
            surge: surgeRes.data.breakdown,
          }
        };

        setEstimation(combined);
        onPriceUpdate?.(combined);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    calculatePrice();
  }, [pickupAddress, dropoffAddress, vehicleType, onPriceUpdate]);

  if (!estimation && !loading) return null;

  return (
    <Card className="bg-gradient-to-br from-slate-50 to-blue-50 border-blue-200">
      <CardContent className="pt-6 space-y-4">
        {loading && (
          <div className="flex items-center justify-center gap-2 text-blue-600">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm font-medium">Calcul du tarif en temps réel...</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 text-red-600 bg-red-50 p-3 rounded-lg">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {estimation && (
          <>
            {/* Distance & Durée */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-lg p-3 border border-blue-100">
                <div className="flex items-center gap-2 mb-1">
                  <Navigation className="w-4 h-4 text-blue-500" />
                  <span className="text-xs font-semibold text-slate-600 uppercase">Distance</span>
                </div>
                <p className="text-lg font-bold text-blue-700">{estimation.distance} km</p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-orange-100">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-orange-500" />
                  <span className="text-xs font-semibold text-slate-600 uppercase">Durée</span>
                </div>
                <p className="text-lg font-bold text-orange-700">{estimation.duration} min</p>
              </div>
            </div>

            {/* Tarification */}
            <div className={`rounded-lg p-4 border-2 ${
              estimation.surgeMultiplier > 1 
                ? 'bg-red-50 border-red-300' 
                : 'bg-green-50 border-green-300'
            }`}>
              <div className="space-y-3">
                {/* Tarif de base */}
                <div className="flex justify-between items-baseline">
                  <span className="text-sm text-slate-600">Tarif de base</span>
                  <span className={`text-lg font-bold ${
                    estimation.surgeMultiplier > 1 ? 'text-red-600 line-through' : 'text-slate-800'
                  }`}>
                    {estimation.baseCost.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                {/* Multiplicateur de demande */}
                {estimation.surgeMultiplier > 1 && (
                  <div className="flex items-center justify-between bg-red-100 rounded p-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-red-600" />
                      <span className="text-xs font-semibold text-red-700">
                        DEMANDE ÉLEVÉE ({estimation.demandCount} courses)
                      </span>
                    </div>
                    <span className="text-sm font-bold text-red-600">×{estimation.surgeMultiplier.toFixed(1)}</span>
                  </div>
                )}

                {/* Tarif final */}
                <div className="flex justify-between items-baseline pt-2 border-t border-slate-300">
                  <span className="text-sm font-semibold text-slate-700">Tarif estimé</span>
                  <span className="text-2xl font-black text-slate-900">
                    {estimation.surgedCost.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                {/* Économies potentielles */}
                {estimation.surgeMultiplier === 1 && (
                  <div className="flex items-center gap-2 text-green-700 text-xs bg-green-100 p-2 rounded">
                    <TrendingDown className="w-3 h-3" />
                    Tarif normal - pas de surcharge demande
                  </div>
                )}
              </div>
            </div>

            {/* Détails de facturation */}
            <details className="text-xs text-slate-600">
              <summary className="cursor-pointer font-semibold text-slate-700 hover:text-slate-900">
                Détails du calcul
              </summary>
              <div className="mt-2 space-y-1 bg-white p-3 rounded border border-slate-200">
                <div className="flex justify-between">
                  <span>Coût km ({estimation.distance} km × tarif):</span>
                  <span className="font-semibold">{estimation.breakdown.distance.per_km.toFixed(0)} FCFA</span>
                </div>
                <div className="flex justify-between">
                  <span>Coût attente ({estimation.duration} min × tarif):</span>
                  <span className="font-semibold">{estimation.breakdown.distance.per_minute.toFixed(0)} FCFA</span>
                </div>
                <div className="flex justify-between">
                  <span>Tarif minimum:</span>
                  <span className="font-semibold">{estimation.breakdown.distance.base} FCFA</span>
                </div>
                {estimation.surgeMultiplier > 1 && (
                  <div className="flex justify-between pt-1 border-t border-slate-200 text-red-600 font-semibold">
                    <span>Surcharge demande (×{estimation.surgeMultiplier}):</span>
                    <span>+{(estimation.surgedCost - estimation.baseCost).toLocaleString('fr-FR')} FCFA</span>
                  </div>
                )}
              </div>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  );
}