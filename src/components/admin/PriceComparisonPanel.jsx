import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Zap, TrendingDown, CheckCircle, AlertCircle, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function PriceComparisonPanel() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleScrape = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const res = await base44.functions.invoke('priceComparisonScraper', {});
      setResult(res.data.results);
    } catch (err) {
      setError(err.message);
      console.error('Erreur scraping:', err);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-3">
          <TrendingDown className="w-8 h-8" />
          <h2 className="text-3xl font-bold">Comparaison de Prix</h2>
        </div>
        <p className="text-blue-100">Scrape automatiquement les meilleures offres et les publie comme flash sales</p>
      </div>

      {/* Sources Info */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {['Amazon', 'AliExpress', 'Alibaba', 'eBay', 'Taobao'].map((source, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-sm font-semibold text-slate-700 mb-2">{source}</p>
            <p className="text-xs text-slate-500">Intégration</p>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <Button
        onClick={handleScrape}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 text-lg font-bold flex items-center justify-center gap-2"
      >
        <Play className="w-5 h-5" />
        {loading ? 'Scraping en cours...' : 'Lancer le scraping & publication'}
      </Button>

      {/* Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-200 rounded-xl p-6"
        >
          <div className="flex items-start gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-green-900 mb-2">Succès!</h3>
              <p className="text-sm text-green-800 mb-4">
                {result.published} meilleures offres publiées automatiquement
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs text-slate-500">Scrapped</p>
                  <p className="text-2xl font-bold text-green-700">{result.scraped}</p>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs text-slate-500">Publiées</p>
                  <p className="text-2xl font-bold text-green-700">{result.published}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Products List */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-700">Produits publiés:</p>
            {result.newProducts.map((product, i) => (
              <div key={i} className="bg-white rounded-lg p-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">{product.name}</p>
                  <p className="text-xs text-slate-500">Réduction: {product.discount}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">-{product.discount}</p>
                  <p className="text-xs text-slate-500">Économies: {product.savings} FCFA</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-3"
        >
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-red-900 mb-1">Erreur</h3>
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-800">
          <strong>💡 Comment ça marche:</strong> Cette fonction scrape les prix des principales plateformes, identifie les meilleures offres et les publie automatiquement comme flash sales sur OXCAR avec un taux de remise attirant.
        </p>
      </div>
    </div>
  );
}