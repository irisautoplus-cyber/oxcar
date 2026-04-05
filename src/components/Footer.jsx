import { Link } from 'react-router-dom';
import { Mail, FileText, Shield, HelpCircle, MessageSquare, Zap, Download, Coins } from 'lucide-react';
import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export default function Footer() {
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    base44.auth.me().then((u) => {
      if (u) {
        base44.entities.Wallet.filter({ user_email: u.email }).then((w) => setWallet(w?.[0] || null)).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  return (
    <footer className="bg-slate-900 text-slate-300 mt-12">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">

          {/* Branding */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center">
                <Zap className="w-5 h-5 text-orange-400" />
              </div>
              <span className="text-white font-bold text-xl tracking-wide">OXCAR</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">La marketplace intelligente qui connecte acheteurs, vendeurs et prestataires de services.

            </p>
          </div>

          {/* Légal */}
          <div>
            <h3 className="text-white font-bold text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-orange-400" /> Légal
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/cgu" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors group">
                  <FileText className="w-3.5 h-3.5 text-slate-600 group-hover:text-orange-400 transition-colors" />
                  Conditions Générales d'Utilisation
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors group">
                  <Shield className="w-3.5 h-3.5 text-slate-600 group-hover:text-orange-400 transition-colors" />
                  Politique de Confidentialité
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-bold text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-orange-400" /> Support
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/help" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors group">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-600 group-hover:text-orange-400 transition-colors" />
                  Centre d'aide &amp; FAQ
                </Link>
              </li>
              <li>
                <a
                  href="https://wa.me/2250101481226"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors group">
                  <span>💬</span> WhatsApp : +225 0101481226
                </a>
              </li>
              <li>
                


                
              </li>
            </ul>
          </div>
        </div>

        {/* Units Banner + Social */}
        <div className="border-t border-slate-800 pt-8 mb-6 space-y-6">
          {/* Unités */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-800 rounded-xl px-5 py-4">
            <div className="flex items-center gap-3">
              <Coins className="w-5 h-5 text-orange-400 shrink-0" />
              <span className="text-sm text-slate-300">
                Vous disposez de <span className="text-orange-400 font-bold">{wallet?.balance ?? 0}</span> unité{(wallet?.balance ?? 0) !== 1 ? 's' : ''}
              </span>
            </div>
            <Link to="/wallet" className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg transition-colors shrink-0">
              <Coins className="w-4 h-4" /> Acheter des unités
            </Link>
          </div>

          {/* Réseaux sociaux */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-sm text-slate-400">Suivez-nous sur :</span>
            <div className="flex items-center gap-3">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-bold rounded-lg transition-colors">
                <span>f</span> Facebook
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold rounded-lg transition-colors">
                ♪ TikTok
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 bg-[#0A66C2] hover:bg-[#0958a8] text-white text-xs font-bold rounded-lg transition-colors">
                in LinkedIn
              </a>
            </div>
          </div>
        </div>

        {/* Download Button Center */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => window.location.href = '/download'}
            className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors"
            title="Installer OXCAR sur votre appareil">
            
            <Download className="w-5 h-5" />
            Télécharger l'application
          </button>
        </div>

        {/* Copyright */}
        <div className="border-t border-slate-800 pt-6 text-xs text-slate-500 text-center space-y-1">
          <p>Copyright &copy; {new Date().getFullYear()} <span className="text-orange-400 font-semibold">irisfundgroup</span> — Tous Droits Réservés</p>
        </div>
      </div>
    </footer>);

}