import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { TrendingUp, RefreshCw, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORIES_INSIGHT = ['services', 'produits', 'opportunités', 'transport'];

export default function AIMarketInsights() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    const now = new Date();
    const hour = now.getHours();
    const period = hour < 12 ? 'matin' : hour < 18 ? 'après-midi' : 'soir';

    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un analyste de marché pour OXCAR, une super app marketplace en Côte d'Ivoire (Afrique de l'Ouest).
Il est ${period} (${now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}).

Génère 4 suggestions de marché intelligentes et concrètes pour les catégories : services artisans, produits à vendre, opportunités business, transport.
Chaque suggestion doit être courte (1 phrase), pertinente pour la Côte d'Ivoire, et orientée action.

Format JSON strict :`,
      response_json_schema: {
        type: 'object',
        properties: {
          insights: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                category: { type: 'string' },
                emoji: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                action_label: { type: 'string' },
                route: { type: 'string' }
              }
            }
          },
          trend_summary: { type: 'string' }
        }
      }
    });

    setInsights(res);
    setLoading(false);
  };

  const routeMap = {
    services: '/services',
    marketplace: '/marketplace',
    opportunities: '/opportunities',
    transport: '/transport',
    flash: '/flash-sales',
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-orange-400" />
          <h2 className="font-bold text-lg">Analyse du marché</h2>
        </div>
        <button
          onClick={fetchInsights}
          disabled={loading}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {insights ? 'Actualiser' : 'Analyser maintenant'}
        </button>
      </div>

      {!insights && !loading && (
        <div className="text-center py-8">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 text-slate-600" />
          <p className="text-slate-400 text-sm">Cliquez pour obtenir les meilleures opportunités du moment</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-4 border-slate-700 border-t-orange-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Analyse du marché en cours...</p>
        </div>
      )}

      {insights && !loading && (
        <>
          {insights.trend_summary && (
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 mb-4 text-sm text-orange-200">
              📊 {insights.trend_summary}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(insights.insights || []).map((item, i) => (
              <div key={i} className="bg-slate-800/60 rounded-xl p-4 border border-slate-700 hover:border-orange-500/40 transition-colors">
                <div className="text-2xl mb-2">{item.emoji}</div>
                <p className="text-xs text-orange-400 font-semibold uppercase tracking-wide mb-1">{item.category}</p>
                <p className="font-semibold text-sm mb-1">{item.title}</p>
                <p className="text-xs text-slate-400 mb-3">{item.description}</p>
                <Link
                  to={routeMap[item.route] || '/marketplace'}
                  className="flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 font-medium"
                >
                  {item.action_label || 'Voir'} <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}