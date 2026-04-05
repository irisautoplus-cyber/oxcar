import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Zap, Loader2, CheckCircle, X, AlertCircle, TrendingUp, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminFlashSalesPanel() {
  const [mode, setMode] = useState('semi-auto'); // manuel, semi-auto, auto
  const [strategy, setStrategy] = useState('trending');
  const [generating, setGenerating] = useState(false);
  const [approving, setApproving] = useState(null);

  const { data: suggestions = [], refetch: refetchSuggestions } = useQuery({
    queryKey: ['flash-suggestions'],
    queryFn: () => base44.asServiceRole.entities.FlashSaleSuggestion.filter({ status: 'pending' }, '-created_date', 50)
  });

  const { data: published = [], refetch: refetchPublished } = useQuery({
    queryKey: ['flash-published'],
    queryFn: () => base44.asServiceRole.entities.FlashSaleSuggestion.filter({ status: 'published' }, '-created_date', 20)
  });

  const handleGenerateSuggestions = async () => {
    setGenerating(true);
    try {
      await base44.functions.invoke('aiFlashSaleSuggestion', {
        count: 5,
        strategy
      });
      refetchSuggestions();
    } catch (err) {
      console.error('Erreur génération:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleApproveSuggestion = async (suggestion) => {
    setApproving(suggestion.id);
    try {
      // Créer la vente flash publiée
      const endTime = new Date();
      endTime.setHours(endTime.getHours() + (suggestion.duration_hours || 24));

      await base44.asServiceRole.entities.FlashSale.create({
        product_name: suggestion.product_name,
        description: suggestion.description,
        original_price: suggestion.original_price,
        sale_price: suggestion.sale_price,
        discount_percent: suggestion.discount_percent,
        image_url: null,
        end_time: endTime.toISOString(),
        stock_remaining: 100,
        category: suggestion.category,
        seller_name: 'OXCAR Admin',
        contact_email: 'admin@oxcar.com',
        is_active: true
      });

      // Marquer suggestion comme publiée
      await base44.asServiceRole.entities.FlashSaleSuggestion.update(suggestion.id, {
        status: 'published'
      });

      refetchSuggestions();
      refetchPublished();
    } catch (err) {
      console.error('Erreur approbation:', err);
    } finally {
      setApproving(null);
    }
  };

  const handleRejectSuggestion = async (id) => {
    try {
      await base44.asServiceRole.entities.FlashSaleSuggestion.update(id, {
        status: 'rejected'
      });
      refetchSuggestions();
    } catch (err) {
      console.error('Erreur rejet:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Zap className="w-6 h-6 text-orange-500" />
          Gestion Ventes Flash
        </h2>
        <p className="text-slate-600 text-sm">
          Gérez les ventes flash avec l'IA: Mode {mode === 'manuel' ? 'Manuel' : mode === 'semi-auto' ? 'Semi-Automatique' : 'Automatique'}
        </p>
      </div>

      {/* Mode Selection */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="font-bold text-slate-800 mb-4">Mode de Ventes Flash</h3>
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { key: 'manuel', label: '✋ Manuel', desc: 'Créer manuellement' },
            { key: 'semi-auto', label: '⚡ Semi-Auto', desc: 'IA suggère, vous validez' },
            { key: 'auto', label: '🤖 Auto', desc: 'IA publie automatiquement' }
          ].map(({ key, label, desc }) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`p-4 rounded-lg border-2 transition-all text-left ${
                mode === key
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-slate-200 bg-white hover:border-orange-300'
              }`}
            >
              <div className="font-bold text-slate-800">{label}</div>
              <div className="text-xs text-slate-500 mt-1">{desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Mode Semi-Auto / Auto */}
      {(mode === 'semi-auto' || mode === 'auto') && (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-6">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Génération IA de Suggestions
          </h3>

          <div className="mb-4">
            <label className="text-sm font-medium text-slate-700 block mb-2">Stratégie</label>
            <select
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            >
              <option value="trending">📈 Tendance (15-30% réduction)</option>
              <option value="seasonal">🌤️ Saisonnière (20-40% réduction)</option>
              <option value="inventory">📦 Liquidation Stock (30-50% réduction)</option>
              <option value="flash_hours">⚡ Flash Ultra (30-60% réduction, 3-6h)</option>
            </select>
          </div>

          <Button
            onClick={handleGenerateSuggestions}
            disabled={generating}
            className="w-full bg-purple-600 hover:bg-purple-700 gap-2"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Génération en cours...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4" />
                Générer 5 Suggestions IA
              </>
            )}
          </Button>
        </div>
      )}

      {/* Suggestions Pending */}
      <Tabs defaultValue="pending" className="bg-white rounded-xl border border-slate-200 p-6">
        <TabsList>
          <TabsTrigger value="pending">
            Suggestions Attente
            {suggestions.length > 0 && (
              <span className="ml-2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {suggestions.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="published">
            Ventes Publiées ({published.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-3 mt-4">
          {suggestions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p>Aucune suggestion en attente</p>
            </div>
          ) : (
            suggestions.map((sug) => (
              <div
                key={sug.id}
                className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-800">{sug.product_name}</h4>
                    <p className="text-sm text-slate-600 mt-1">{sug.description}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-orange-600">
                      {sug.discount_percent}%
                    </div>
                    <div className="text-xs text-slate-500">de réduction</div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mb-3 text-sm">
                  <div>
                    <span className="text-slate-500">Original</span>
                    <p className="font-semibold text-slate-800 line-through">
                      {sug.original_price.toLocaleString()} FCFA
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Promo</span>
                    <p className="font-bold text-green-600">
                      {sug.sale_price.toLocaleString()} FCFA
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Durée</span>
                    <p className="font-semibold text-slate-800">{sug.duration_hours}h</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Confiance IA</span>
                    <p className="font-bold text-purple-600">{sug.confidence_score}%</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-2 rounded text-xs text-blue-700 mb-3">
                  💡 {sug.reason}
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleApproveSuggestion(sug)}
                    disabled={approving === sug.id}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    {approving === sug.id ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="w-4 h-4 mr-2" />
                    )}
                    Approuver & Publier
                  </Button>
                  <Button
                    onClick={() => handleRejectSuggestion(sug.id)}
                    variant="outline"
                    className="flex-1"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Rejeter
                  </Button>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="published" className="space-y-3 mt-4">
          {published.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Zap className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p>Aucune vente flash publiée</p>
            </div>
          ) : (
            published.map((flash) => (
              <div key={flash.id} className="border border-green-200 bg-green-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-800">{flash.product_name}</h4>
                    <p className="text-sm text-slate-600">
                      {flash.sale_price.toLocaleString()} FCFA • {flash.discount_percent}% réduction
                    </p>
                  </div>
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}