import { useState } from 'react';
import { X, ArrowRight, CheckCircle, TrendingDown, Zap, MessageSquare } from 'lucide-react';

const STEPS = {
  CLIENT_OFFER: 'client_offer',
  DRIVER_COUNTER: 'driver_counter',
  FAIR_PRICE: 'fair_price',
  ACCEPTED: 'accepted',
};

export default function NegotiationPanel({ driver, suggestedPrice, category, onConfirm, onClose }) {
  const [step, setStep] = useState(STEPS.CLIENT_OFFER);
  const [clientOffer, setClientOffer] = useState(Math.round(suggestedPrice * 0.85 / 100) * 100);
  const [driverCounter, setDriverCounter] = useState(null);
  const [fairPrice, setFairPrice] = useState(null);
  const [finalPrice, setFinalPrice] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const categoryMeta = {
    eco: { emoji: '🛵', label: 'Éco' },
    confort: { emoji: '🚗', label: 'Confort' },
    premium: { emoji: '🚙', label: 'Premium VIP' },
  }[category] || { emoji: '🚗', label: 'Standard' };

  // Step 1: Client sends offer → driver responds with counter
  const handleSendClientOffer = () => {
    setIsLoading(true);
    setTimeout(() => {
      // Driver counters between client offer and suggested price
      const gap = suggestedPrice - clientOffer;
      const counter = gap > 0
        ? Math.round((clientOffer + gap * 0.6) / 100) * 100
        : suggestedPrice;
      setDriverCounter(counter);

      // OXCAR fair price: average of market (between counter and suggested, slightly below suggested)
      const market = Math.round(((counter + suggestedPrice) / 2) / 100) * 100;
      setFairPrice(market);

      setIsLoading(false);
      setStep(STEPS.DRIVER_COUNTER);
    }, 1800);
  };

  // Step 2a: Client accepts driver counter
  const handleAcceptDriverCounter = () => {
    setFinalPrice(driverCounter);
    setStep(STEPS.ACCEPTED);
  };

  // Step 2b: Client accepts OXCAR fair price
  const handleAcceptFairPrice = () => {
    setFinalPrice(fairPrice);
    setStep(STEPS.ACCEPTED);
  };

  // Step 2c: Client re-negotiates (go back to offer step with current counter as base)
  const handleReNegotiate = () => {
    setClientOffer(Math.round((clientOffer + driverCounter) / 2 / 100) * 100);
    setDriverCounter(null);
    setFairPrice(null);
    setStep(STEPS.CLIENT_OFFER);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-md rounded-t-3xl border-t border-white/10 shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Négociation en direct</p>
            <h2 className="text-white font-bold text-lg">{categoryMeta.emoji} {driver?.name || 'Chauffeur'}</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white w-8 h-8 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Driver card */}
        <div className="mx-5 mb-4 bg-white/5 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center text-2xl">
            {categoryMeta.emoji}
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold">{driver?.name || 'Kofi A.'}</p>
            <p className="text-slate-400 text-xs">⭐ {driver?.rating || '4.8'} · {driver?.plate || 'AB 1042'} · {driver?.eta || '3 min'}</p>
          </div>
          <span className="text-xs text-slate-400 bg-white/10 px-2 py-1 rounded-lg">{categoryMeta.label}</span>
        </div>

        {/* ===== STEP 1: Client makes offer ===== */}
        {step === STEPS.CLIENT_OFFER && (
          <div className="px-5 pb-6 space-y-4">
            <div className="bg-white/5 rounded-2xl p-4 space-y-1">
              <p className="text-slate-400 text-xs">Prix du marché OXCAR</p>
              <p className="text-2xl font-bold text-white">{suggestedPrice?.toLocaleString()} <span className="text-sm text-slate-400">FCFA</span></p>
            </div>

            <div>
              <p className="text-slate-300 text-sm font-semibold mb-2">💬 Votre offre au chauffeur</p>
              <div className="flex items-center bg-white/10 border border-white/20 rounded-2xl overflow-hidden">
                <input
                  type="number"
                  value={clientOffer}
                  onChange={(e) => setClientOffer(Number(e.target.value))}
                  className="flex-1 bg-transparent text-white text-2xl font-bold px-4 py-3 outline-none"
                />
                <span className="text-slate-400 text-sm pr-4">FCFA</span>
              </div>
              {clientOffer < suggestedPrice * 0.55 && (
                <p className="text-red-400 text-xs mt-1">⚠️ Offre trop basse — risque de refus</p>
              )}
            </div>

            {/* Quick amounts */}
            <div className="flex gap-2">
              {[0.75, 0.85, 1].map(ratio => (
                <button
                  key={ratio}
                  onClick={() => setClientOffer(Math.round(suggestedPrice * ratio / 100) * 100)}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold bg-white/10 text-slate-300 hover:bg-white/20 transition-colors text-center"
                >
                  {ratio === 1 ? 'Prix fixe' : `-${Math.round((1 - ratio) * 100)}%`}
                  <br />
                  <span className="text-white font-bold">{(Math.round(suggestedPrice * ratio / 100) * 100).toLocaleString()} F</span>
                </button>
              ))}
            </div>

            <button
              onClick={handleSendClientOffer}
              disabled={isLoading || !clientOffer || clientOffer <= 0}
              className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 text-black font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-colors"
            >
              {isLoading ? (
                <><div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> Envoi en cours...</>
              ) : (
                <><MessageSquare className="w-5 h-5" /> Envoyer mon offre</>
              )}
            </button>
          </div>
        )}

        {/* ===== STEP 2: Driver counter + OXCAR fair price ===== */}
        {step === STEPS.DRIVER_COUNTER && (
          <div className="px-5 pb-6 space-y-3">
            {/* Offer vs Counter */}
            <div className="bg-white/5 rounded-2xl p-4">
              <p className="text-slate-400 text-xs mb-3">Récapitulatif de la négociation</p>
              <div className="flex items-center justify-between gap-2">
                <div className="text-center flex-1">
                  <p className="text-xs text-slate-500 mb-1">Votre offre</p>
                  <p className="text-lg font-bold text-white">{clientOffer?.toLocaleString()} F</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600" />
                <div className="text-center flex-1">
                  <p className="text-xs text-slate-500 mb-1">Contre-offre chauffeur</p>
                  <p className="text-lg font-bold text-orange-400">{driverCounter?.toLocaleString()} F</p>
                </div>
              </div>
            </div>

            {/* OXCAR Fair Price */}
            <div className="bg-gradient-to-r from-yellow-500/20 to-yellow-400/10 border border-yellow-400/30 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <p className="text-yellow-300 text-xs font-bold uppercase tracking-wider">Prix juste OXCAR</p>
              </div>
              <p className="text-3xl font-black text-yellow-400">{fairPrice?.toLocaleString()} <span className="text-base text-yellow-500">FCFA</span></p>
              <p className="text-slate-400 text-xs mt-1">Basé sur la concurrence locale et les courses similaires</p>
            </div>

            {/* 3 actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAcceptFairPrice}
                className="col-span-2 bg-yellow-400 hover:bg-yellow-300 text-black font-black py-3.5 rounded-2xl flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" /> Accepter le prix juste — {fairPrice?.toLocaleString()} F
              </button>
              <button
                onClick={handleAcceptDriverCounter}
                className="bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 text-green-400 font-semibold py-3 rounded-2xl text-sm flex items-center justify-center gap-1"
              >
                <CheckCircle className="w-4 h-4" /> {driverCounter?.toLocaleString()} F
              </button>
              <button
                onClick={handleReNegotiate}
                className="bg-white/10 hover:bg-white/20 text-slate-300 font-semibold py-3 rounded-2xl text-sm flex items-center justify-center gap-1"
              >
                <TrendingDown className="w-4 h-4" /> Renegocier
              </button>
            </div>
          </div>
        )}

        {/* ===== STEP 3: Accepted ===== */}
        {step === STEPS.ACCEPTED && (
          <div className="px-5 pb-6 space-y-4">
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-9 h-9 text-green-400" />
              </div>
              <p className="text-green-400 font-bold text-xl">Prix accordé !</p>
              <p className="text-4xl font-black text-white mt-1">{finalPrice?.toLocaleString()} FCFA</p>
              <p className="text-slate-400 text-sm mt-1">Avec {driver?.name || 'votre chauffeur'}</p>
            </div>
            <button
              onClick={() => onConfirm({ price: finalPrice, driver })}
              className="w-full bg-yellow-400 hover:bg-yellow-300 text-black font-black py-4 rounded-2xl text-lg"
            >
              🚗 Confirmer la course
            </button>
          </div>
        )}
      </div>
    </div>
  );
}