import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Star, Send, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function TestimonialsSection({ compact = false }) {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ rating: 5, content: '' });
  const queryClient = useQueryClient();

  const { data: testimonials = [] } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => base44.entities.Testimonial.filter({ is_approved: true }, '-created_date', 10)
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Testimonial.create({
        author_name: user.full_name,
        author_email: user.email,
        rating: formData.rating,
        content: formData.content,
        is_approved: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      setFormData({ rating: 5, content: '' });
      setShowForm(false);
    }
  });

  if (compact) {
    const avgRating = testimonials.length > 0
      ? (testimonials.reduce((s, t) => s + t.rating, 0) / testimonials.length).toFixed(1)
      : '5.0';
    return (
      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-1.5">
        <div className="flex gap-0.5">
          {[1,2,3,4,5].map(i => (
            <Star key={i} className="w-3 h-3 fill-orange-400 text-orange-400" />
          ))}
        </div>
        <span className="text-white text-xs font-semibold">{avgRating}</span>
        <span className="text-white/70 text-xs">({testimonials.length} avis)</span>
      </div>
    );
  }

  return (
    <div className="py-16 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-3">
            <MessageCircle className="w-6 h-6 text-orange-500" />
            <h2 className="text-3xl font-bold text-slate-800">Témoignages</h2>
          </div>
          <p className="text-slate-600">Ce que disent nos utilisateurs</p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {testimonials.map((testimonial, idx) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow"
            >
              {/* Rating Stars */}
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < testimonial.rating
                        ? 'fill-orange-400 text-orange-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>

              {/* Content */}
              <p className="text-slate-700 text-sm mb-4 italic">"{testimonial.content}"</p>

              {/* Author */}
              <div className="pt-4 border-t border-slate-200">
                <p className="font-semibold text-slate-800 text-sm">{testimonial.author_name}</p>
                <p className="text-xs text-slate-500">{new Date(testimonial.created_date).toLocaleDateString('fr-FR')}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA or Form */}
        {user ? (
          !showForm ? (
            <div className="text-center">
              <Button
                onClick={() => setShowForm(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                Laisser un témoignage
              </Button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-8"
            >
              <h3 className="text-xl font-bold text-slate-800 mb-6">Votre témoignage</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Note</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(rating => (
                      <button
                        key={rating}
                        onClick={() => setFormData({ ...formData, rating })}
                        className="transition-transform"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            rating <= formData.rating
                              ? 'fill-orange-400 text-orange-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Votre avis *</label>
                  <textarea
                    placeholder="Partagez votre expérience avec OXCAR..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows="4"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="flex-1"
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={() => submitMutation.mutate()}
                    disabled={!formData.content.trim() || submitMutation.isPending}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    {submitMutation.isPending ? 'Envoi...' : 'Envoyer'}
                  </Button>
                </div>

                <p className="text-xs text-slate-500 italic">
                  Votre témoignage sera approuvé par notre équipe avant publication.
                </p>
              </div>
            </motion.div>
          )
        ) : (
          <div className="text-center bg-blue-50 rounded-xl border border-blue-200 p-8">
            <p className="text-slate-700 mb-4">Connectez-vous pour laisser un témoignage</p>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Se connecter
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}