import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Sparkles, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

export default function AIOpportunitiesPanel({ onRefresh }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleRun = async () => {
    setLoading(true);
    setResult(null);
    const res = await base44.functions.invoke('scrapeOpportunities', {});
    if (res?.data?.success) {
      setResult({ ok: true, count: res.data.count });
      onRefresh?.();
    } else {
      setResult({ ok: false });
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl px-4 py-3">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
        <Sparkles className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-purple-800">IA Veille Opportunités</p>
        <p className="text-xs text-purple-600">Recherche automatique sur les réseaux & web africain</p>
      </div>
      {result && (
        <div className="flex items-center gap-1 text-xs font-semibold">
          {result.ok
            ? <><CheckCircle className="w-4 h-4 text-green-500" /><span className="text-green-600">+{result.count} publiées</span></>
            : <><AlertCircle className="w-4 h-4 text-red-400" /><span className="text-red-500">Erreur</span></>}
        </div>
      )}
      <button
        onClick={handleRun}
        disabled={loading}
        className="flex items-center gap-1.5 text-white text-xs font-bold px-3 py-2 rounded-xl disabled:opacity-60 transition-opacity hover:opacity-90 shrink-0"
        style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        {loading ? 'Recherche...' : 'Lancer'}
      </button>
    </div>
  );
}