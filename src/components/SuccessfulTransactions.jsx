import { useState, useEffect } from 'react';
import { TrendingUp, ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const transactions = [
  { city: "KEBILI", date: "20/02/2026", action: "VENDU", qty: "400 TONNE(s)", category: "fruits et légumes", product: "Dattes deglette Nour", from: "Tunisie", to: "Tunisie" },
  { city: "ABIDJAN", date: "19/02/2026", action: "VENDU", qty: "2 TONNE(s)", category: "café cacao thé", product: "Café moulu", from: "Côte d'Ivoire", to: "Côte d'Ivoire" },
  { city: "JIND", date: "18/02/2026", action: "ACHETÉ", qty: "100 TON(s)", category: "aliments pour animaux", product: "Cotton Seed Hull", from: "Inde", to: "Bénin" },
  { city: "PARIS", date: "07/02/2026", action: "ACHETÉ", qty: "1 TONNE(s)", category: "épices aromates", product: "Vanille", from: "France", to: "France" },
  { city: "TUNIS", date: "31/01/2026", action: "VENDU", qty: "2 CONTAINER(s)", category: "Industrie exploitation", product: "TOUT TYPE DE PEINTURE", from: "Tunisie", to: "Afrique du Sud" },
  { city: "BOUSKOURA", date: "31/01/2026", action: "VENDU", qty: "200 TONNE(s)", category: "fruits secs et graines", product: "Fruits secs grillés", from: "Maroc", to: "France" },
  { city: "COTONOU", date: "26/01/2026", action: "VENDU", qty: "600 TONNE(s)", category: "transport transit logistique", product: "Soja, sésame", from: "Bénin", to: "Bénin" },
  { city: "AIN ATIQ TEMARA", date: "22/01/2026", action: "VENDU", qty: "10000 TONNE(s)", category: "autres", product: "SC, G1, G2, GNF, GNA", from: "Maroc", to: "Maroc" },
  { city: "ABIDJAN", date: "16/01/2026", action: "VENDU", qty: "50 KILO(s)", category: "huiles", product: "Beurre de karité", from: "Côte d'Ivoire", to: "France" },
  { city: "ABIDJAN", date: "16/01/2026", action: "VENDU", qty: "5 KILO(s)", category: "matières grasses", product: "Beurre de coco", from: "Côte d'Ivoire", to: "France" },
];

export default function SuccessfulTransactions() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % transactions.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const tx = transactions[current];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-white" />
          <h2 className="text-white font-bold text-base">Grâce à OXCAR</h2>
        </div>
        <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-medium">
          {transactions.length} transactions récentes
        </span>
      </div>

      {/* Intro */}
      <div className="bg-amber-50 border-b border-amber-100 px-6 py-3">
        <p className="text-sm text-amber-800">
          🔍 <strong>VOS RECHERCHES</strong> — Si vous ne trouvez pas d'affaire correspondant à votre recherche, nous vous conseillons d'enregistrer gratuitement votre propre annonce.{' '}
          <Link to="/products" className="text-amber-700 underline font-semibold hover:text-amber-900">
            Cliquez ici
          </Link>
          , elle sera diffusée rapidement sur OXCAR.
        </p>
      </div>

      {/* Animated ticker */}
      <div className="px-6 py-5">
        <div key={current} className="transition-all duration-500">
          <div className="flex items-start gap-3 mb-4">
            <div className={`shrink-0 mt-0.5 px-2 py-0.5 rounded text-xs font-bold ${tx.action === 'VENDU' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
              {tx.action}
            </div>
            <div>
              <p className="text-slate-800 font-medium text-sm leading-snug">
                Un membre de <span className="font-bold text-slate-900">{tx.city}</span> nous signale le{' '}
                <span className="text-slate-600">{tx.date}</span> avoir{' '}
                <span className={`font-bold ${tx.action === 'VENDU' ? 'text-green-700' : 'text-blue-700'}`}>{tx.action}</span>{' '}
                <span className="font-semibold text-orange-600">{tx.qty}</span> de{' '}
                <span className="italic text-slate-600">{tx.category}</span>{' '}
                (<span className="font-medium">{tx.product}</span>)
              </p>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <span className="font-medium text-slate-700">{tx.from}</span>
                <ChevronRight className="w-3 h-3" />
                <span className="font-medium text-slate-700">{tx.to}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Dots */}
        <div className="flex gap-1 mb-4">
          {transactions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all ${i === current ? 'bg-green-600 w-6' : 'bg-slate-200 w-1.5'}`}
            />
          ))}
        </div>

        {/* All transactions list */}
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {transactions.map((t, i) => (
            <div
              key={i}
              onClick={() => setCurrent(i)}
              className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors text-xs ${i === current ? 'bg-green-50 border border-green-200' : 'hover:bg-slate-50'}`}
            >
              <span className={`shrink-0 px-1.5 py-0.5 rounded text-xs font-bold ${t.action === 'VENDU' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                {t.action}
              </span>
              <span className="text-slate-600 truncate">
                <strong>{t.city}</strong> · {t.qty} de {t.product} · {t.from} → {t.to}
              </span>
              <span className="text-slate-400 shrink-0">{t.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 flex items-center justify-between">
        <p className="text-xs text-slate-500">Vous aussi vous avez conclu une affaire ?</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus className="w-3 h-3" /> Dites-le nous
        </Link>
      </div>
    </div>
  );
}