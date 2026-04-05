import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Globe, Search, CheckCircle } from 'lucide-react';

const COUNTRIES = [
  // Afrique de l'Ouest (priorité)
  { code: 'CI', name: "Côte d'Ivoire", flag: '🇨🇮', region: 'Afrique de l\'Ouest' },
  { code: 'SN', name: 'Sénégal', flag: '🇸🇳', region: 'Afrique de l\'Ouest' },
  { code: 'ML', name: 'Mali', flag: '🇲🇱', region: 'Afrique de l\'Ouest' },
  { code: 'BF', name: 'Burkina Faso', flag: '🇧🇫', region: 'Afrique de l\'Ouest' },
  { code: 'GN', name: 'Guinée', flag: '🇬🇳', region: 'Afrique de l\'Ouest' },
  { code: 'TG', name: 'Togo', flag: '🇹🇬', region: 'Afrique de l\'Ouest' },
  { code: 'BJ', name: 'Bénin', flag: '🇧🇯', region: 'Afrique de l\'Ouest' },
  { code: 'NE', name: 'Niger', flag: '🇳🇪', region: 'Afrique de l\'Ouest' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', region: 'Afrique de l\'Ouest' },
  { code: 'GH', name: 'Ghana', flag: '🇬🇭', region: 'Afrique de l\'Ouest' },
  { code: 'GM', name: 'Gambie', flag: '🇬🇲', region: 'Afrique de l\'Ouest' },
  { code: 'SL', name: 'Sierra Leone', flag: '🇸🇱', region: 'Afrique de l\'Ouest' },
  { code: 'LR', name: 'Liberia', flag: '🇱🇷', region: 'Afrique de l\'Ouest' },
  { code: 'GW', name: 'Guinée-Bissau', flag: '🇬🇼', region: 'Afrique de l\'Ouest' },
  { code: 'CV', name: 'Cap-Vert', flag: '🇨🇻', region: 'Afrique de l\'Ouest' },
  { code: 'MR', name: 'Mauritanie', flag: '🇲🇷', region: 'Afrique de l\'Ouest' },
  // Afrique Centrale
  { code: 'CM', name: 'Cameroun', flag: '🇨🇲', region: 'Afrique Centrale' },
  { code: 'CD', name: 'RD Congo', flag: '🇨🇩', region: 'Afrique Centrale' },
  { code: 'CG', name: 'Congo', flag: '🇨🇬', region: 'Afrique Centrale' },
  { code: 'GA', name: 'Gabon', flag: '🇬🇦', region: 'Afrique Centrale' },
  { code: 'CF', name: 'RCA', flag: '🇨🇫', region: 'Afrique Centrale' },
  { code: 'TD', name: 'Tchad', flag: '🇹🇩', region: 'Afrique Centrale' },
  // Afrique du Nord
  { code: 'MA', name: 'Maroc', flag: '🇲🇦', region: 'Afrique du Nord' },
  { code: 'DZ', name: 'Algérie', flag: '🇩🇿', region: 'Afrique du Nord' },
  { code: 'TN', name: 'Tunisie', flag: '🇹🇳', region: 'Afrique du Nord' },
  { code: 'EG', name: 'Égypte', flag: '🇪🇬', region: 'Afrique du Nord' },
  // Afrique de l'Est
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', region: 'Afrique de l\'Est' },
  { code: 'ET', name: 'Éthiopie', flag: '🇪🇹', region: 'Afrique de l\'Est' },
  { code: 'TZ', name: 'Tanzanie', flag: '🇹🇿', region: 'Afrique de l\'Est' },
  { code: 'UG', name: 'Ouganda', flag: '🇺🇬', region: 'Afrique de l\'Est' },
  // Europe
  { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe' },
  { code: 'BE', name: 'Belgique', flag: '🇧🇪', region: 'Europe' },
  { code: 'CH', name: 'Suisse', flag: '🇨🇭', region: 'Europe' },
  { code: 'DE', name: 'Allemagne', flag: '🇩🇪', region: 'Europe' },
  { code: 'GB', name: 'Royaume-Uni', flag: '🇬🇧', region: 'Europe' },
  { code: 'ES', name: 'Espagne', flag: '🇪🇸', region: 'Europe' },
  { code: 'IT', name: 'Italie', flag: '🇮🇹', region: 'Europe' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', region: 'Europe' },
  // Amériques
  { code: 'US', name: 'États-Unis', flag: '🇺🇸', region: 'Amériques' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'Amériques' },
  { code: 'BR', name: 'Brésil', flag: '🇧🇷', region: 'Amériques' },
  // Asie
  { code: 'CN', name: 'Chine', flag: '🇨🇳', region: 'Asie' },
  { code: 'IN', name: 'Inde', flag: '🇮🇳', region: 'Asie' },
  { code: 'JP', name: 'Japon', flag: '🇯🇵', region: 'Asie' },
];

export default function CountrySelectModal({ onClose }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = COUNTRIES.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase())
  );

  // Grouper par région
  const regions = [...new Set(filtered.map(c => c.region))];

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    await base44.auth.updateMe({ country: selected.code, country_name: selected.name });
    setSaving(false);
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 px-6 py-5 text-center">
          <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-white font-bold text-xl">Votre pays</h2>
          <p className="text-slate-400 text-sm mt-1">Sélectionnez votre pays pour personnaliser votre expérience</p>
        </div>

        {/* Search */}
        <div className="px-4 pt-4 pb-2 relative">
          <Search className="absolute left-7 top-1/2 mt-1 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un pays..."
            className="w-full border-2 border-slate-200 focus:border-orange-400 rounded-2xl pl-9 pr-4 py-2.5 text-sm outline-none transition-colors"
            autoFocus
          />
        </div>

        {/* Liste */}
        <div className="overflow-y-auto max-h-64 px-4 pb-2">
          {regions.map(region => (
            <div key={region}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide px-1 py-2">{region}</p>
              {filtered.filter(c => c.region === region).map(country => (
                <button
                  key={country.code}
                  onClick={() => setSelected(country)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all mb-0.5 ${
                    selected?.code === country.code
                      ? 'bg-orange-50 border-2 border-orange-400'
                      : 'hover:bg-slate-50 border-2 border-transparent'
                  }`}
                >
                  <span className="text-2xl">{country.flag}</span>
                  <span className="text-sm font-medium text-slate-700 flex-1 text-left">{country.name}</span>
                  {selected?.code === country.code && (
                    <CheckCircle className="w-4 h-4 text-orange-500 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 pb-5 pt-3 border-t border-slate-100">
          {selected && (
            <div className="flex items-center gap-2 bg-orange-50 rounded-xl px-3 py-2 mb-3">
              <span className="text-xl">{selected.flag}</span>
              <span className="text-sm font-semibold text-orange-700">{selected.name} sélectionné</span>
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={!selected || saving}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold py-3 rounded-2xl transition-colors flex items-center justify-center gap-2"
          >
            {saving
              ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : 'Confirmer mon pays'
            }
          </button>
        </div>
      </div>
    </div>
  );
}