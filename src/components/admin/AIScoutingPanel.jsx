import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Zap, Search, Loader2, CheckCircle, AlertCircle, Globe, TrendingUp, Filter, Rss, Database, Brain, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion, AnimatePresence } from 'framer-motion';

const RSS_SOURCES_DISPLAY = [
  { name: 'Jeune Afrique', flag: '🌍', type: 'Actualités' },
  { name: 'Agence Ecofin', flag: '💹', type: 'Économie' },
  { name: 'Financial Afrik', flag: '🏦', type: 'Finance' },
  { name: 'Abidjan.net', flag: '🇨🇮', type: 'CI' },
  { name: 'Fratmat CI', flag: '🇨🇮', type: 'CI' },
  { name: 'Weetracker', flag: '🚀', type: 'Tech' },
  { name: 'Disrupt Africa', flag: '💡', type: 'Startups' },
  { name: 'Africa Business', flag: '💼', type: 'Business' },
];

const PUBLIC_APIS_DISPLAY = [
  { name: 'Banque Mondiale', icon: '🌐', desc: 'PIB & indicateurs pays africains' },
  { name: 'Open Data CI', icon: '🇨🇮', desc: 'Données ouvertes Côte d\'Ivoire' },
  { name: 'FAO Prix Marché', icon: '🌾', desc: 'Prix produits alimentaires Afrique' },
];

export default function AIScoutingPanel() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [region, setRegion] = useState('all');
  const [category, setCategory] = useState('all');
  const [sourceTypes, setSourceTypes] = useState(['rss', 'api', 'ai']);
  const [showArticles, setShowArticles] = useState(false);
  const [activeTab, setActiveTab] = useState('config');

  const toggleSourceType = (type) => {
    setSourceTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleLaunchScouting = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveTab('results');

    try {
      const response = await base44.functions.invoke('marketIntelligence', {
        region,
        category,
        source_types: sourceTypes,
      });
      setResult(response.data);
    } catch (err) {
      setError(err.message || 'Erreur lors de la veille');
      setActiveTab('config');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
          <Brain className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="font-bold text-slate-800 text-lg">IA Veille Marché Multi-Sources</h3>
          <p className="text-xs text-slate-400">RSS · APIs publiques · Analyse IA</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
        {[
          { id: 'config', label: '⚙️ Config' },
          { id: 'sources', label: '📡 Sources' },
          { id: 'results', label: '📊 Résultats' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeTab === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Config */}
      {activeTab === 'config' && (
        <div className="space-y-4">
          {/* Source types */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Sources à activer</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'rss', icon: <Rss className="w-4 h-4" />, label: 'Flux RSS', color: 'orange' },
                { id: 'api', icon: <Database className="w-4 h-4" />, label: 'APIs publiques', color: 'blue' },
                { id: 'ai', icon: <Brain className="w-4 h-4" />, label: 'Analyse IA', color: 'purple' },
              ].map(s => {
                const active = sourceTypes.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleSourceType(s.id)}
                    className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all text-xs font-semibold ${
                      active
                        ? s.color === 'orange' ? 'bg-orange-50 border-orange-400 text-orange-700'
                          : s.color === 'blue' ? 'bg-blue-50 border-blue-400 text-blue-700'
                          : 'bg-purple-50 border-purple-400 text-purple-700'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    {s.icon}
                    <span>{s.label}</span>
                    {active && <span className="text-[10px]">✓ Actif</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Région</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">🌍 Toute l'Afrique</SelectItem>
                  <SelectItem value="ivory-coast">🇨🇮 Côte d'Ivoire</SelectItem>
                  <SelectItem value="west-africa">🌍 Afrique de l'Ouest</SelectItem>
                  <SelectItem value="africa">🌐 Continent Africain</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Catégorie</label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes</SelectItem>
                  <SelectItem value="achat_groupé">Achat Groupé</SelectItem>
                  <SelectItem value="partenariat">Partenariat</SelectItem>
                  <SelectItem value="investissement">Investissement</SelectItem>
                  <SelectItem value="emploi">Emploi</SelectItem>
                  <SelectItem value="autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleLaunchScouting}
            disabled={loading || sourceTypes.length === 0}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white gap-2"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Veille en cours...</>
            ) : (
              <><Zap className="w-4 h-4" />Lancer la veille</>
            )}
          </Button>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}
        </div>
      )}

      {/* Tab: Sources */}
      {activeTab === 'sources' && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
              <Rss className="w-3.5 h-3.5 text-orange-500" /> Flux RSS ({RSS_SOURCES_DISPLAY.length} sources)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {RSS_SOURCES_DISPLAY.map((s, i) => (
                <div key={i} className="flex items-center gap-2 bg-orange-50 border border-orange-100 rounded-lg px-2 py-1.5 text-xs">
                  <span>{s.flag}</span>
                  <div>
                    <p className="font-semibold text-slate-700">{s.name}</p>
                    <p className="text-slate-400 text-[10px]">{s.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-blue-500" /> APIs Marchés Publics
            </p>
            <div className="space-y-1.5">
              {PUBLIC_APIS_DISPLAY.map((api, i) => (
                <div key={i} className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-xs">
                  <span className="text-lg">{api.icon}</span>
                  <div>
                    <p className="font-semibold text-slate-700">{api.name}</p>
                    <p className="text-slate-400 text-[10px]">{api.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-100 rounded-lg p-3">
            <p className="text-xs font-bold text-purple-700 flex items-center gap-1 mb-1">
              <Brain className="w-3.5 h-3.5" /> Analyse IA
            </p>
            <p className="text-xs text-purple-600">L'IA synthétise les actualités RSS et les données de marché pour générer des opportunités business concrètes et localisées.</p>
          </div>
        </div>
      )}

      {/* Tab: Results */}
      {activeTab === 'results' && (
        <div className="space-y-3">
          {loading && (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-600">Veille en cours...</p>
              <p className="text-xs text-slate-400 mt-1">Collecte RSS → APIs → Analyse IA</p>
            </div>
          )}

          {!loading && !result && !error && (
            <div className="text-center py-8 text-slate-400">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Lancez la veille pour voir les résultats</p>
            </div>
          )}

          {result && !loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {/* KPIs */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-orange-50 rounded-xl p-3 text-center border border-orange-100">
                  <p className="text-xl font-black text-orange-600">{result.rss_count}</p>
                  <p className="text-[10px] text-slate-500">Articles RSS</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                  <p className="text-xl font-black text-blue-600">{result.market_data_available ? '✓' : '—'}</p>
                  <p className="text-[10px] text-slate-500">Données marché</p>
                </div>
                <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
                  <p className="text-xl font-black text-green-600">{result.opportunities_created}</p>
                  <p className="text-[10px] text-slate-500">Opportunités</p>
                </div>
              </div>

              {/* Résumé marché */}
              {result.market_summary && (
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                  <p className="text-xs font-bold text-purple-700 mb-1">📊 Synthèse marché IA</p>
                  <p className="text-xs text-purple-800">{result.market_summary}</p>
                </div>
              )}

              {/* Secteurs tendance */}
              {result.trending_sectors?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-500 mb-1">🔥 Secteurs en tendance</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.trending_sectors.map((s, i) => (
                      <span key={i} className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Articles collectés */}
              {result.top_articles?.length > 0 && (
                <div>
                  <button
                    onClick={() => setShowArticles(v => !v)}
                    className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-800"
                  >
                    {showArticles ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    Articles sources ({result.top_articles.length})
                  </button>
                  <AnimatePresence>
                    {showArticles && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden mt-2 space-y-1.5"
                      >
                        {result.top_articles.map((a, i) => (
                          <div key={i} className="bg-slate-50 border border-slate-100 rounded-lg p-2 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-slate-700 line-clamp-1">{a.title}</p>
                              {a.link && (
                                <a href={a.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 shrink-0">
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            <p className="text-slate-400 mt-0.5">{a.source} · {a.category}</p>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Succès */}
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3">
                <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-green-800">Veille complétée</p>
                  <p className="text-xs text-green-600">{new Date(result.timestamp).toLocaleString('fr-FR')}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}