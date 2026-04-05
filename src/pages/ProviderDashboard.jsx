import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Star, TrendingUp, MessageSquare, AlertCircle } from 'lucide-react';

export default function ProviderDashboard() {
  const [user, setUser] = useState(null);
  const [providerReviews, setProviderReviews] = useState([]);

  useEffect(() => {
    const getUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch {
        await base44.auth.redirectToLogin();
      }
    };
    getUser();
  }, []);

  // Fetch les avis du prestataire (produits, services, ou personne)
  const { data: reviews = [] } = useQuery({
    queryKey: ['provider-reviews', user?.full_name],
    queryFn: async () => {
      if (!user) return [];
      
      // Récupérer tous les avis approuvés pour ce prestataire
      const allReviews = await base44.entities.Review.filter({
        $or: [
          { item_name: user.full_name, status: 'approved' },
          { created_by: user.email, status: 'approved' }
        ]
      }, '-created_date', 1000);
      
      setProviderReviews(allReviews);
      return allReviews;
    },
    enabled: !!user,
  });

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  // Calculer les KPIs
  const totalReviews = reviews.length;
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;
  
  const trustScore = reviews.length > 0 
    ? Math.round((averageRating / 5) * 100)
    : 0;

  // Distribution des notes
  const ratingDistribution = [
    { rating: '5⭐', count: reviews.filter(r => r.rating === 5).length },
    { rating: '4⭐', count: reviews.filter(r => r.rating === 4).length },
    { rating: '3⭐', count: reviews.filter(r => r.rating === 3).length },
    { rating: '2⭐', count: reviews.filter(r => r.rating === 2).length },
    { rating: '1⭐', count: reviews.filter(r => r.rating === 1).length },
  ];

  // Évolution du score au fil du temps (groupé par mois)
  const scoreOverTime = (() => {
    const monthlyData = {};
    reviews.forEach(review => {
      const date = new Date(review.created_date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey, ratings: [], count: 0 };
      }
      monthlyData[monthKey].ratings.push(review.rating);
      monthlyData[monthKey].count += 1;
    });

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({
        month: month.substring(5), // Afficher juste MM
        avgRating: (data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length).toFixed(1),
        trustScore: Math.round((data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length / 5) * 100),
      }));
  })();

  // Répartition des types d'avis
  const reviewTypeDistribution = [
    { name: 'Produits', value: reviews.filter(r => r.item_type === 'product').length, color: '#3b82f6' },
    { name: 'Services', value: reviews.filter(r => r.item_type === 'service').length, color: '#10b981' },
    { name: 'Autres', value: reviews.filter(r => r.item_type !== 'product' && r.item_type !== 'service').length, color: '#f59e0b' },
  ].filter(d => d.value > 0);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Tableau de bord Prestataire</h1>
        <p className="text-slate-300">Suivez vos avis, notes et évolution de confiance</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Reviews */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Total d'Avis</p>
              <p className="text-3xl font-bold text-slate-800">{totalReviews}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500">Avis approuvés</p>
        </div>

        {/* Average Rating */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Note Moyenne</p>
              <p className="text-3xl font-bold text-slate-800">{averageRating}</p>
            </div>
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-yellow-500" />
            </div>
          </div>
          <p className="text-xs text-slate-500">Sur 5 étoiles</p>
        </div>

        {/* Trust Score */}
        <div className={`rounded-xl border-2 p-6 shadow-sm hover:shadow-md transition-shadow ${getScoreColor(trustScore).split(' ').join(' ')}`}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide mb-1">Score de Confiance</p>
              <p className="text-3xl font-bold">{trustScore}%</p>
            </div>
            <div className="w-10 h-10 bg-opacity-20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs opacity-70">Basé sur {totalReviews} avis</p>
        </div>
      </div>

      {/* Charts Grid */}
      {totalReviews > 0 ? (
        <>
          {/* Distribution des notes */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Distribution des Notes</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ratingDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="rating" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Evolution du score */}
          {scoreOverTime.length > 1 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-6">Évolution du Score de Confiance</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={scoreOverTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    formatter={(value) => `${value}%`}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="trustScore" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={{ fill: '#10b981', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Score (%)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="avgRating" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    dot={{ fill: '#f59e0b', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Note Moyenne"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Répartition par type */}
          {reviewTypeDistribution.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-6">Répartition des Avis par Type</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={reviewTypeDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name} (${value})`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {reviewTypeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Recent Reviews Summary */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Avis Récents</h2>
                <div className="space-y-3 max-h-72 overflow-y-auto">
                  {reviews.slice(0, 5).map(review => (
                    <div key={review.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-slate-500">
                          {new Date(review.created_date).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-700">{review.title}</p>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h3 className="font-bold text-blue-900 mb-2">Pas d'avis encore</h3>
          <p className="text-blue-700 text-sm">Vos avis apparaîtront ici une fois approuvés par l'équipe de modération.</p>
        </div>
      )}
    </div>
  );
}