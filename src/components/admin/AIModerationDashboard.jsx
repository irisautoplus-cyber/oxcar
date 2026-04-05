import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { AlertTriangle, CheckCircle2, XCircle, RotateCw, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const riskConfig = {
  low: { bg: 'bg-green-100', text: 'text-green-700', label: 'Faible' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Moyen' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Élevé' },
  critical: { bg: 'bg-red-100', text: 'text-red-700', label: 'Critique' }
};

export default function AIModerationDashboard() {
  const [activeTab, setActiveTab] = useState('listings');
  const queryClient = useQueryClient();

  const { data: moderatedListings = [] } = useQuery({
    queryKey: ['moderated-listings'],
    queryFn: async () => {
      try {
        return await base44.asServiceRole.entities.Review.filter(
          { listing_type: { $exists: true } },
          '-created_date',
          100
        );
      } catch {
        return [];
      }
    }
  });

  const { data: flaggedReviews = [] } = useQuery({
    queryKey: ['flagged-reviews'],
    queryFn: async () => {
      try {
        return await base44.asServiceRole.entities.Review.filter(
          { is_flagged: true },
          '-created_date',
          100
        );
      } catch {
        return [];
      }
    }
  });

  const runModerationMutation = useMutation({
    mutationFn: async ({ type, id, listingType }) => {
      if (type === 'review') {
        return await base44.functions.invoke('moderateReviewAI', { review_id: id });
      } else {
        return await base44.functions.invoke('moderateListingAI', { 
          listing_type: listingType, 
          listing_id: id 
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderated-listings'] });
      queryClient.invalidateQueries({ queryKey: ['flagged-reviews'] });
    }
  });

  const deleteItemMutation = useMutation({
    mutationFn: async ({ type, id }) => {
      if (type === 'review') {
        await base44.asServiceRole.entities.Review.delete(id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flagged-reviews'] });
    }
  });

  const approveItemMutation = useMutation({
    mutationFn: async ({ type, id }) => {
      if (type === 'review') {
        await base44.asServiceRole.entities.Review.update(id, {
          is_flagged: false,
          is_approved: true
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flagged-reviews'] });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-orange-500" /> Modération IA
        </h2>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white p-2 rounded-lg border border-slate-200">
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'listings'
              ? 'bg-orange-100 text-orange-700'
              : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          Annonces ({moderatedListings.length})
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'reviews'
              ? 'bg-orange-100 text-orange-700'
              : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          Avis ({flaggedReviews.length})
        </button>
      </div>

      {/* Listings Tab */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          {moderatedListings.length === 0 ? (
            <div className="bg-green-50 rounded-lg border border-green-200 p-8 text-center">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-400" />
              <p className="text-green-700 font-medium">Aucune annonce signalée</p>
            </div>
          ) : (
            <div className="space-y-3">
              {moderatedListings.map((item, idx) => {
                const config = riskConfig[item.risk_level] || riskConfig.medium;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-white rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-bold text-slate-800">{item.listing_id}</h3>
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${config.bg} ${config.text}`}>
                            {config.label}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mb-2">{item.reason}</p>
                        <p className="text-xs text-slate-500">
                          Type: <strong>{item.violation_type}</strong> • {item.listing_type}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => runModerationMutation.mutate({
                            type: 'listing',
                            id: item.listing_id,
                            listingType: item.listing_type
                          })}
                          className="flex items-center gap-1"
                        >
                          <RotateCw className="w-3 h-3" /> Re-analyser
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {flaggedReviews.length === 0 ? (
            <div className="bg-green-50 rounded-lg border border-green-200 p-8 text-center">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-400" />
              <p className="text-green-700 font-medium">Aucun avis à modérer</p>
            </div>
          ) : (
            <div className="space-y-3">
              {flaggedReviews.map((review, idx) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-slate-800">Avis de {review.rater_email}</h3>
                        <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-semibold">
                          ⚠️ Signalé
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 italic mb-2">"{review.comment}"</p>
                      <p className="text-xs text-slate-500">
                        Note: {review.rating}/5 • Raison: <strong>{review.moderation_reason}</strong>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => approveItemMutation.mutate({ type: 'review', id: review.id })}
                        className="flex items-center gap-1 text-green-600 hover:text-green-700"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Approuver
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (window.confirm('Supprimer cet avis?')) {
                            deleteItemMutation.mutate({ type: 'review', id: review.id });
                          }
                        }}
                        className="flex items-center gap-1 text-red-600 hover:text-red-700"
                      >
                        <XCircle className="w-3 h-3" /> Supprimer
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
        <p>
          <strong>💡 Modération IA automatique:</strong> Analysez les annonces et avis suspectes pour détecter fraudes, spam, harcèlement, contenu offensant et données personnelles exposées.
        </p>
      </div>
    </div>
  );
}