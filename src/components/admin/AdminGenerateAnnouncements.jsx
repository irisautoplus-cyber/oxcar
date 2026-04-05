import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Zap, Loader2, CheckCircle, AlertCircle, Package, Wrench, Briefcase, MapPin, Globe, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const CATEGORIES = [
  { id: 'all', label: 'Toutes', icon: '🎯' },
  { id: 'products', label: 'Produits', icon: '📦' },
  { id: 'services', label: 'Services', icon: '🔧' },
  { id: 'opportunities', label: 'Opportunités', icon: '💼' },
  { id: 'flash-sales', label: 'Ventes Flash', icon: '⚡' },
];

const REGIONS = [
  { id: 'all', label: 'Monde entier' },
  { id: 'afrique_ouest', label: '🌍 Afrique de l\'Ouest' },
  { id: 'afrique_centrale', label: '🌍 Afrique Centrale' },
  { id: 'afrique_nord', label: '🌍 Afrique du Nord' },
  { id: 'afrique_est', label: '🌍 Afrique de l\'Est' },
  { id: 'afrique_sud', label: '🌍 Afrique du Sud' },
  { id: 'europe', label: '🌍 Europe' },
  { id: 'amerique', label: '🌍 Amériques' },
  { id: 'asie', label: '🌍 Asie' },
  { id: 'moyen_orient', label: '🌍 Moyen-Orient' },
];

const COUNTRIES = [
  { id: 'all', label: 'Tous les pays', flag: '🌍', region: 'all' },
  // Afrique de l'Ouest
  { id: 'CI', label: "Côte d'Ivoire", flag: '🇨🇮', region: 'afrique_ouest' },
  { id: 'SN', label: 'Sénégal', flag: '🇸🇳', region: 'afrique_ouest' },
  { id: 'ML', label: 'Mali', flag: '🇲🇱', region: 'afrique_ouest' },
  { id: 'BF', label: 'Burkina Faso', flag: '🇧🇫', region: 'afrique_ouest' },
  { id: 'GN', label: 'Guinée', flag: '🇬🇳', region: 'afrique_ouest' },
  { id: 'TG', label: 'Togo', flag: '🇹🇬', region: 'afrique_ouest' },
  { id: 'BJ', label: 'Bénin', flag: '🇧🇯', region: 'afrique_ouest' },
  { id: 'NE', label: 'Niger', flag: '🇳🇪', region: 'afrique_ouest' },
  { id: 'NG', label: 'Nigeria', flag: '🇳🇬', region: 'afrique_ouest' },
  { id: 'GH', label: 'Ghana', flag: '🇬🇭', region: 'afrique_ouest' },
  { id: 'LR', label: 'Liberia', flag: '🇱🇷', region: 'afrique_ouest' },
  { id: 'SL', label: 'Sierra Leone', flag: '🇸🇱', region: 'afrique_ouest' },
  { id: 'GM', label: 'Gambie', flag: '🇬🇲', region: 'afrique_ouest' },
  { id: 'GW', label: 'Guinée-Bissau', flag: '🇬🇼', region: 'afrique_ouest' },
  { id: 'MR', label: 'Mauritanie', flag: '🇲🇷', region: 'afrique_ouest' },
  // Afrique Centrale
  { id: 'CM', label: 'Cameroun', flag: '🇨🇲', region: 'afrique_centrale' },
  { id: 'CG', label: 'Congo', flag: '🇨🇬', region: 'afrique_centrale' },
  { id: 'CD', label: 'RD Congo', flag: '🇨🇩', region: 'afrique_centrale' },
  { id: 'GA', label: 'Gabon', flag: '🇬🇦', region: 'afrique_centrale' },
  { id: 'CF', label: 'Centrafrique', flag: '🇨🇫', region: 'afrique_centrale' },
  { id: 'TD', label: 'Tchad', flag: '🇹🇩', region: 'afrique_centrale' },
  { id: 'GQ', label: 'Guinée Équatoriale', flag: '🇬🇶', region: 'afrique_centrale' },
  // Afrique du Nord
  { id: 'MA', label: 'Maroc', flag: '🇲🇦', region: 'afrique_nord' },
  { id: 'DZ', label: 'Algérie', flag: '🇩🇿', region: 'afrique_nord' },
  { id: 'TN', label: 'Tunisie', flag: '🇹🇳', region: 'afrique_nord' },
  { id: 'EG', label: 'Égypte', flag: '🇪🇬', region: 'afrique_nord' },
  { id: 'LY', label: 'Libye', flag: '🇱🇾', region: 'afrique_nord' },
  // Afrique de l'Est
  { id: 'ET', label: 'Éthiopie', flag: '🇪🇹', region: 'afrique_est' },
  { id: 'KE', label: 'Kenya', flag: '🇰🇪', region: 'afrique_est' },
  { id: 'TZ', label: 'Tanzanie', flag: '🇹🇿', region: 'afrique_est' },
  { id: 'UG', label: 'Ouganda', flag: '🇺🇬', region: 'afrique_est' },
  { id: 'RW', label: 'Rwanda', flag: '🇷🇼', region: 'afrique_est' },
  { id: 'BI', label: 'Burundi', flag: '🇧🇮', region: 'afrique_est' },
  { id: 'SO', label: 'Somalie', flag: '🇸🇴', region: 'afrique_est' },
  // Afrique du Sud
  { id: 'ZA', label: 'Afrique du Sud', flag: '🇿🇦', region: 'afrique_sud' },
  { id: 'AO', label: 'Angola', flag: '🇦🇴', region: 'afrique_sud' },
  { id: 'ZM', label: 'Zambie', flag: '🇿🇲', region: 'afrique_sud' },
  { id: 'MZ', label: 'Mozambique', flag: '🇲🇿', region: 'afrique_sud' },
  { id: 'MG', label: 'Madagascar', flag: '🇲🇬', region: 'afrique_sud' },
  // Europe
  { id: 'FR', label: 'France', flag: '🇫🇷', region: 'europe' },
  { id: 'BE', label: 'Belgique', flag: '🇧🇪', region: 'europe' },
  { id: 'CH', label: 'Suisse', flag: '🇨🇭', region: 'europe' },
  { id: 'DE', label: 'Allemagne', flag: '🇩🇪', region: 'europe' },
  { id: 'ES', label: 'Espagne', flag: '🇪🇸', region: 'europe' },
  { id: 'IT', label: 'Italie', flag: '🇮🇹', region: 'europe' },
  { id: 'GB', label: 'Royaume-Uni', flag: '🇬🇧', region: 'europe' },
  { id: 'PT', label: 'Portugal', flag: '🇵🇹', region: 'europe' },
  // Amériques
  { id: 'US', label: 'États-Unis', flag: '🇺🇸', region: 'amerique' },
  { id: 'CA', label: 'Canada', flag: '🇨🇦', region: 'amerique' },
  { id: 'BR', label: 'Brésil', flag: '🇧🇷', region: 'amerique' },
  { id: 'HT', label: 'Haïti', flag: '🇭🇹', region: 'amerique' },
  // Asie
  { id: 'CN', label: 'Chine', flag: '🇨🇳', region: 'asie' },
  { id: 'IN', label: 'Inde', flag: '🇮🇳', region: 'asie' },
  { id: 'JP', label: 'Japon', flag: '🇯🇵', region: 'asie' },
  // Moyen-Orient
  { id: 'AE', label: 'Émirats Arabes Unis', flag: '🇦🇪', region: 'moyen_orient' },
  { id: 'SA', label: 'Arabie Saoudite', flag: '🇸🇦', region: 'moyen_orient' },
  { id: 'TR', label: 'Turquie', flag: '🇹🇷', region: 'moyen_orient' },
];

const CITIES_BY_COUNTRY = {
  all: [],
  CI: ['Abidjan', 'Bouaké', 'Daloa', 'San-Pédro', 'Yamoussoukro', 'Korhogo', 'Man', 'Divo'],
  SN: ['Dakar', 'Thiès', 'Saint-Louis', 'Ziguinchor', 'Kaolack', 'Mbour'],
  ML: ['Bamako', 'Sikasso', 'Mopti', 'Ségou', 'Kayes', 'Tombouctou'],
  BF: ['Ouagadougou', 'Bobo-Dioulasso', 'Koudougou', 'Banfora', 'Ouahigouya'],
  GN: ['Conakry', 'Nzérékoré', 'Kankan', 'Labé', 'Kindia'],
  CM: ['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Maroua', 'Bamenda'],
  TG: ['Lomé', 'Sokodé', 'Kara', 'Atakpamé', 'Kpalimé'],
  BJ: ['Cotonou', 'Porto-Novo', 'Parakou', 'Abomey', 'Bohicon'],
  NE: ['Niamey', 'Zinder', 'Maradi', 'Agadez', 'Tahoua'],
  NG: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Benin City'],
  GH: ['Accra', 'Kumasi', 'Tamale', 'Sekondi-Takoradi', 'Cape Coast'],
  MA: ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir'],
  DZ: ['Alger', 'Oran', 'Constantine', 'Annaba', 'Tlemcen'],
  TN: ['Tunis', 'Sfax', 'Sousse', 'Monastir', 'Bizerte'],
  EG: ['Le Caire', 'Alexandrie', 'Gizeh', 'Louxor', 'Assouan'],
  ET: ['Addis-Abeba', 'Dire Dawa', 'Mekele', 'Gondar', 'Hawassa'],
  KE: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'],
  ZA: ['Johannesburg', 'Le Cap', 'Durban', 'Pretoria', 'Port Elizabeth'],
  FR: ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Lille', 'Toulouse', 'Nice'],
  BE: ['Bruxelles', 'Liège', 'Anvers', 'Gand', 'Charleroi'],
  CH: ['Genève', 'Zurich', 'Bâle', 'Lausanne', 'Berne'],
  DE: ['Berlin', 'Munich', 'Hambourg', 'Francfort', 'Cologne'],
  ES: ['Madrid', 'Barcelone', 'Valence', 'Séville', 'Bilbao'],
  IT: ['Rome', 'Milan', 'Naples', 'Turin', 'Florence'],
  GB: ['Londres', 'Birmingham', 'Manchester', 'Leeds', 'Glasgow'],
  PT: ['Lisbonne', 'Porto', 'Braga', 'Coimbra', 'Faro'],
  US: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'Atlanta'],
  CA: ['Toronto', 'Montréal', 'Vancouver', 'Ottawa', 'Calgary'],
  BR: ['São Paulo', 'Rio de Janeiro', 'Brasilia', 'Salvador', 'Fortaleza'],
  HT: ['Port-au-Prince', 'Cap-Haïtien', 'Gonaïves', 'Saint-Marc'],
  CN: ['Pékin', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Chengdu'],
  IN: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'],
  JP: ['Tokyo', 'Osaka', 'Kyoto', 'Yokohama', 'Nagoya'],
  AE: ['Dubaï', 'Abu Dhabi', 'Sharjah', 'Ajman'],
  SA: ['Riyad', 'Djeddah', 'La Mecque', 'Médine', 'Dammam'],
  TR: ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya'],
  CG: ['Brazzaville', 'Pointe-Noire', 'Dolisie'],
  CD: ['Kinshasa', 'Lubumbashi', 'Mbuji-Mayi', 'Kisangani'],
  GA: ['Libreville', 'Port-Gentil', 'Franceville'],
  RW: ['Kigali', 'Butare', 'Gisenyi'],
  TZ: ['Dar es Salaam', 'Dodoma', 'Zanzibar', 'Arusha'],
};

export default function AdminGenerateAnnouncements() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [selectedRegion, setSelectedRegion] = useState('all');

  const filteredCountries = selectedRegion === 'all'
    ? COUNTRIES
    : COUNTRIES.filter(c => c.id === 'all' || c.region === selectedRegion);

  const cities = CITIES_BY_COUNTRY[selectedCountry] || [];

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products', refreshTrigger],
    queryFn: () => base44.asServiceRole.entities.Product.list('-created_date', 3)
  });
  const { data: services = [] } = useQuery({
    queryKey: ['admin-services', refreshTrigger],
    queryFn: () => base44.asServiceRole.entities.Service.list('-created_date', 3)
  });
  const { data: opportunities = [] } = useQuery({
    queryKey: ['admin-opportunities', refreshTrigger],
    queryFn: () => base44.asServiceRole.entities.Opportunity.list('-created_date', 3)
  });
  const { data: flashSales = [] } = useQuery({
    queryKey: ['admin-flash-sales', refreshTrigger],
    queryFn: () => base44.asServiceRole.entities.FlashSale.list('-created_date', 3)
  });

  const handleGenerate = async () => {
    setLoading(true);
    setStatus(null);
    const countryObj = COUNTRIES.find(c => c.id === selectedCountry);
    const cityLabel = selectedCity === 'all' ? null : selectedCity;
    const countryLabel = selectedCountry === 'all' ? null : countryObj?.label;

    try {
      const result = await base44.functions.invoke('generateAutoAnnouncements', {
        category: selectedCategory,
        country: countryLabel,
        city: cityLabel,
      });
      setStatus({ type: 'success', message: result.data.message });
      setTimeout(() => setRefreshTrigger(t => t + 1), 1000);
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    }
    setLoading(false);
  };

  const handleRegionChange = (id) => {
    setSelectedRegion(id);
    setSelectedCountry('all');
    setSelectedCity('all');
  };

  const handleCountryChange = (id) => {
    setSelectedCountry(id);
    setSelectedCity('all');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold mb-1">Générer des Annonces</h3>
          <p className="text-orange-100 text-sm">Par pays, ville et catégorie</p>
        </div>
        <Zap className="w-8 h-8 shrink-0" />
      </div>

      {status && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-4 p-3 rounded-lg flex items-start gap-2 ${status.type === 'success' ? 'bg-green-500/20 text-green-100' : 'bg-red-500/20 text-red-100'}`}
        >
          {status.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
          <p className="text-sm">{status.message}</p>
        </motion.div>
      )}

      {/* Région */}
      <div className="mb-3">
        <div className="flex items-center gap-1.5 text-orange-100 text-xs font-bold uppercase tracking-wide mb-2">
          <Globe className="w-3.5 h-3.5" /> Région
        </div>
        <div className="flex flex-wrap gap-1.5">
          {REGIONS.map(r => (
            <button
              key={r.id}
              onClick={() => handleRegionChange(r.id)}
              className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedRegion === r.id ? 'bg-white text-orange-600 scale-105' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pays */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-orange-100 text-xs font-bold uppercase tracking-wide mb-2">
          <MapPin className="w-3.5 h-3.5" /> Pays
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
          {filteredCountries.map(c => (
            <button
              key={c.id}
              onClick={() => handleCountryChange(c.id)}
              className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 shrink-0 ${selectedCountry === c.id ? 'bg-white text-orange-600 scale-105' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
              <span>{c.flag}</span>
              <span className="truncate">{c.id === 'all' ? 'Tous' : c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Ville */}
      {selectedCountry !== 'all' && (
        <div className="mb-4">
          <div className="flex items-center gap-1.5 text-orange-100 text-xs font-bold uppercase tracking-wide mb-2">
            <Building2 className="w-3.5 h-3.5" /> Ville
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedCity('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCity === 'all' ? 'bg-white text-orange-600' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
              Toutes
            </button>
            {cities.map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCity === city ? 'bg-white text-orange-600' : 'bg-white/20 text-white hover:bg-white/30'}`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Catégorie */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-orange-100 text-xs font-bold uppercase tracking-wide mb-2">
          <MapPin className="w-3.5 h-3.5" /> Catégorie
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedCategory === cat.id ? 'bg-white text-orange-600 scale-105' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
              <span className="mr-1">{cat.icon}</span>{cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Résumé sélection */}
      <div className="bg-white/10 rounded-lg px-4 py-2 mb-4 text-xs text-orange-100 flex flex-wrap gap-2">
        <span>🌍 {COUNTRIES.find(c => c.id === selectedCountry)?.label || 'Tous pays'}</span>
        {selectedCountry !== 'all' && <span>📍 {selectedCity === 'all' ? 'Toutes villes' : selectedCity}</span>}
        <span>🏷️ {CATEGORIES.find(c => c.id === selectedCategory)?.label}</span>
      </div>

      <Button
        onClick={handleGenerate}
        disabled={loading}
        className="w-full bg-white text-orange-600 hover:bg-orange-50 font-bold py-3 flex items-center justify-center gap-2"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Génération...</>
        ) : (
          <><Zap className="w-5 h-5" /> Générer les annonces</>
        )}
      </Button>

      {/* Stats */}
      {(products.length > 0 || services.length > 0 || opportunities.length > 0 || flashSales.length > 0) && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 grid grid-cols-4 gap-2">
          {[
            { count: products.length, label: 'Produits', icon: '📦' },
            { count: services.length, label: 'Services', icon: '🔧' },
            { count: opportunities.length, label: 'Opport.', icon: '💼' },
            { count: flashSales.length, label: 'Flash', icon: '⚡' },
          ].map((s, i) => (
            <div key={i} className="bg-white/20 rounded-lg p-2 text-center">
              <div className="text-lg">{s.icon}</div>
              <p className="text-lg font-bold">{s.count}</p>
              <p className="text-[10px] opacity-80">{s.label}</p>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}