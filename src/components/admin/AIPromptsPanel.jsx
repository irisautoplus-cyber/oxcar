import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Brain, Play, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const prompts = [
  {
    id: 'matching',
    title: 'Matching Acheteur/Vendeur',
    icon: '🤝',
    description: 'Analyse la compatibilité entre vendeur et acheteur',
    function: 'aiMatchingBuyerSeller',
    params: ['buyerId', 'sellerId']
  },
  {
    id: 'listing',
    title: 'Rédaction d\'Annonce',
    icon: '📝',
    description: 'Génère des annonces persuasives et optimisées',
    function: 'aiListingWriter',
    params: ['productName', 'category', 'price', 'description']
  },
  {
    id: 'fraud',
    title: 'Détection Fraude',
    icon: '🚨',
    description: 'Détecte les risques et signaux de fraude',
    function: 'aiFraudDetection',
    params: ['userEmail', 'transactionAmount', 'productCategory', 'sellerHistory', 'buyerBehavior']
  },
  {
    id: 'pricing',
    title: 'Estimation Prix Marché',
    icon: '💰',
    description: 'Estime le prix optimal basé sur le marché',
    function: 'aiMarketPriceEstimation',
    params: ['productName', 'category', 'condition', 'specifications', 'location']
  },
  {
    id: 'notifications',
    title: 'Notifications Intelligentes',
    icon: '🔔',
    description: 'Génère notifications personnalisées',
    function: 'aiSmartNotifications',
    params: ['userProfile', 'recentBrowsingHistory', 'purchaseHistory', 'preferences']
  }
];

export default function AIPromptsPanel() {
  const [activeTab, setActiveTab] = useState('matching');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({});

  const activePrompt = prompts.find(p => p.id === activeTab);

  const handleTest = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await base44.functions.invoke(activePrompt.function, formData);
      setResult(res.data);
    } catch (err) {
      setResult({ error: err.message });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Brain className="w-8 h-8" />
          <h2 className="text-3xl font-bold">Prompts IA Avancés</h2>
        </div>
        <p className="text-purple-100">5 prompts IA pour optimiser votre plateforme</p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5 bg-white border border-slate-200">
          {prompts.map(prompt => (
            <TabsTrigger key={prompt.id} value={prompt.id} className="text-xs">
              {prompt.icon}
            </TabsTrigger>
          ))}
        </TabsList>

        {prompts.map(prompt => (
          <TabsContent key={prompt.id} value={prompt.id}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            >
              <div>
                <h3 className="text-2xl font-bold text-slate-800 mb-1">{prompt.title}</h3>
                <p className="text-slate-600">{prompt.description}</p>
              </div>

              {/* Form */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-lg">
                {prompt.params.map(param => (
                  <div key={param}>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      {param}
                    </label>
                    <Input
                      placeholder={`Entrez ${param}`}
                      value={formData[param] || ''}
                      onChange={(e) => setFormData({ ...formData, [param]: e.target.value })}
                    />
                  </div>
                ))}
              </div>

              {/* Button */}
              <Button
                onClick={handleTest}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Traitement...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Tester le prompt
                  </>
                )}
              </Button>

              {/* Result */}
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-lg ${result.error ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}
                >
                  {result.error ? (
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div className="text-sm text-red-800">{result.error}</div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <p className="font-semibold text-green-900">Résultat IA</p>
                      </div>
                      <pre className="bg-white rounded p-3 overflow-auto text-xs text-slate-800 max-h-64">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {prompts.map(prompt => (
          <div key={prompt.id} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-3xl mb-2">{prompt.icon}</p>
            <p className="text-sm font-semibold text-slate-800">{prompt.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}