import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Phone, Clock, Zap, Loader2, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TransportMatching() {
  const [user, setUser] = useState(null);
  const [acceptedMatches, setAcceptedMatches] = useState([]);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  // Récupère les matchs pour tous les transporteurs
  const { data: matches = [], isLoading, refetch } = useQuery({
    queryKey: ['transport-matches'],
    queryFn: () => base44.functions.invoke('matchTransportClients', {}),
    select: (res) => res.data?.matches || [],
    refetchInterval: 30000, // Refresh toutes les 30 sec
    enabled: !!user,
  });

  const handleAccept = async (request) => {
    // Marque la demande comme acceptée
    await base44.entities.TaxiRequest.update(request.id, {
      status: 'acceptée',
      driver_name: user?.full_name,
      driver_phone: user?.phone || '',
    });

    setAcceptedMatches([...acceptedMatches, request.id]);
    refetch();
  };



  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Zap className="w-5 h-5 text-orange-500" />
          Demandes à proximité
        </h3>
        <Button
          onClick={() => refetch()}
          disabled={isLoading}
          variant="outline"
          size="sm"
          className="gap-1"
        >
          {isLoading ? (
            <><Loader2 className="w-3 h-3 animate-spin" /> Recherche...</>
          ) : (
            <><Navigation className="w-3 h-3" /> Actualiser</>
          )}
        </Button>
      </div>

      {matches.length > 0 ? (
        <div className="grid gap-3">
          {matches.map(req => (
            <div
              key={req.id}
              className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <p className="font-semibold text-slate-800 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    {req.pickup_address}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">→ {req.dropoff_address}</p>
                </div>
                <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-1 rounded-full">
                  {new Date(req.created_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex items-center gap-4 text-sm mb-3">
                {req.client_name && (
                  <span className="text-slate-600">{req.client_name}</span>
                )}
                {req.contact_phone && (
                  <a
                    href={`tel:${req.contact_phone}`}
                    className="text-orange-500 hover:underline flex items-center gap-1"
                  >
                    <Phone className="w-3 h-3" />
                    {req.contact_phone}
                  </a>
                )}
                {req.estimated_price && (
                  <span className="font-bold text-slate-800">{req.estimated_price} FCFA</span>
                )}
              </div>

              {!acceptedMatches.includes(req.id) ? (
                <Button
                  onClick={() => handleAccept(req)}
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  size="sm"
                >
                  Accepter cette course
                </Button>
              ) : (
                <div className="text-center text-green-600 text-sm font-semibold py-2 bg-green-50 rounded-lg">
                  ✓ Acceptée
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-400">
          <Clock className="w-10 h-10 mx-auto mb-2 text-slate-300" />
          <p className="font-medium">Aucune demande pour le moment</p>
          <p className="text-sm">Actualisez pour voir les nouvelles demandes</p>
        </div>
      )}
    </div>
  );
}