import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { ShoppingBag, Zap, Wrench, TrendingUp, Lock, Star, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

function blur(text, len = 8) {
  return text ? text.substring(0, 3) + '•'.repeat(len) : '••••••••';
}

function GuestProductCard({ product }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative group"
    >
      {product.image_url ? (
        <img src={product.image_url} alt={product.name} className="w-full h-36 object-cover" />
      ) : (
        <div className="w-full h-36 bg-gradient-to-br from-orange-50 to-amber-100 flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-orange-300" />
        </div>
      )}
      {product.is_featured && (
        <span className="absolute top-2 left-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">⭐ Vedette</span>
      )}
      <div className="p-3">
        <p className="font-bold text-slate-800 text-sm truncate">{product.name}</p>
        <p className="text-orange-600 font-black text-base mt-0.5">{product.price?.toLocaleString('fr-FR')} F</p>
        <div className="flex items-center gap-1 mt-1 text-xs text-slate-400">
          <MapPin className="w-3 h-3" />
          <span className="truncate">{product.seller_location || 'Abidjan'}</span>
        </div>
        {/* Blurred contact */}
        <div className="mt-2 flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1.5 border border-dashed border-slate-200">
          <Lock className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="text-xs text-slate-400 font-mono">{blur(product.contact_email)}</span>
        </div>
      </div>
    </motion.div>
  );
}

function GuestServiceCard({ service }) {
  const emojis = { livraison:'🚚', plomberie:'🔩', électricité:'⚡', informatique:'💻', coiffure:'💇', menuiserie:'🪚', peinture:'🖌️', autre:'⚙️' };
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 relative"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-xl shrink-0">
          {emojis[service.category] || '⚙️'}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-slate-800 text-sm truncate">{service.name}</p>
          <p className="text-xs text-slate-500 truncate">{service.provider_name}</p>
          <p className="text-purple-600 font-bold text-sm mt-1">
            {service.price_min?.toLocaleString('fr-FR')}{service.price_max ? ` – ${service.price_max?.toLocaleString('fr-FR')}` : ''} F
          </p>
          {service.rating && (
            <div className="flex items-center gap-1 mt-0.5">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs text-slate-500">{service.rating}</span>
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1.5 border border-dashed border-slate-200">
        <Lock className="w-3 h-3 text-slate-400 shrink-0" />
        <span className="text-xs text-slate-400">Connectez-vous pour contacter</span>
      </div>
    </motion.div>
  );
}

function GuestFlashCard({ sale }) {
  const pct = sale.discount_percent || Math.round(((sale.original_price - sale.sale_price) / sale.original_price) * 100);
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl border-2 border-red-200 p-4 relative overflow-hidden"
    >
      <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded-full">-{pct}%</div>
      {sale.image_url && (
        <img src={sale.image_url} alt={sale.product_name} className="w-full h-28 object-cover rounded-xl mb-3" />
      )}
      <p className="font-bold text-slate-800 text-sm truncate">{sale.product_name}</p>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-red-600 font-black text-lg">{sale.sale_price?.toLocaleString('fr-FR')} F</span>
        {sale.original_price && (
          <span className="text-slate-400 line-through text-xs">{sale.original_price?.toLocaleString('fr-FR')} F</span>
        )}
      </div>
      {sale.stock_remaining > 0 && (
        <p className="text-xs text-red-500 font-semibold mt-1">⚠️ {sale.stock_remaining} restant{sale.stock_remaining > 1 ? 's' : ''}</p>
      )}
      <div className="mt-2 flex items-center gap-1.5 bg-white/60 rounded-lg px-2 py-1.5 border border-dashed border-red-200">
        <Lock className="w-3 h-3 text-red-400 shrink-0" />
        <span className="text-xs text-red-500 font-semibold">Inscrivez-vous pour acheter</span>
      </div>
    </motion.div>
  );
}

export default function GuestShowcase() {
  const { data: products = [] } = useQuery({
    queryKey: ['guest-products'],
    queryFn: () => base44.entities.Product.list('-created_date', 4),
  });
  const { data: services = [] } = useQuery({
    queryKey: ['guest-services'],
    queryFn: () => base44.entities.Service.list('-created_date', 3),
  });
  const { data: flashSales = [] } = useQuery({
    queryKey: ['guest-flash'],
    queryFn: () => base44.entities.FlashSale.filter({ is_active: true }, '-created_date', 3),
  });

  if (products.length === 0 && services.length === 0 && flashSales.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="space-y-8"
    >
      {/* CTA Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-orange-200 mb-1">🎁 Offre de bienvenue</p>
          <h3 className="text-xl font-black">Inscrivez-vous et recevez 20 crédits offerts !</h3>
          <p className="text-orange-100 text-sm mt-1">Accédez à toutes les annonces, contacts et opportunités B2B</p>
        </div>
        <button
          onClick={() => base44.auth.redirectToLogin()}
          className="shrink-0 bg-white text-orange-600 font-black px-6 py-3 rounded-xl hover:bg-orange-50 transition-colors flex items-center gap-2 text-sm"
        >
          S'inscrire gratuitement <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Flash Sales */}
      {flashSales.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Zap className="w-5 h-5 text-red-500" /> Ventes Flash en cours
              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">LIVE</span>
            </h2>
            <Link to="/flash-sales" className="text-orange-500 text-xs font-semibold flex items-center gap-1 hover:underline">
              Voir tout <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {flashSales.map(sale => <GuestFlashCard key={sale.id} sale={sale} />)}
          </div>
        </section>
      )}

      {/* Products */}
      {products.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-blue-500" /> Produits disponibles
            </h2>
            <Link to="/marketplace" className="text-orange-500 text-xs font-semibold flex items-center gap-1 hover:underline">
              Voir tout <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {products.map(p => <GuestProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Services */}
      {services.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-purple-500" /> Services disponibles
            </h2>
            <Link to="/services" className="text-orange-500 text-xs font-semibold flex items-center gap-1 hover:underline">
              Voir tout <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {services.map(s => <GuestServiceCard key={s.id} service={s} />)}
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <div className="bg-slate-900 rounded-2xl p-6 text-center text-white">
        <p className="text-2xl font-black mb-2">🚀 Rejoignez OXCAR maintenant</p>
        <p className="text-slate-300 text-sm mb-4">Des milliers d'annonces vous attendent. Inscription 100% gratuite.</p>
        <button
          onClick={() => base44.auth.redirectToLogin()}
          className="bg-orange-500 hover:bg-orange-600 text-white font-black px-8 py-3 rounded-xl transition-colors text-sm"
        >
          Créer mon compte gratuitement →
        </button>
      </div>
    </motion.div>
  );
}