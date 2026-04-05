import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings, AlertCircle } from 'lucide-react';

export default function AdminConfig() {
  const [config, setConfig] = useState({
    siteName: 'OptiMarket',
    maintenanceMode: false,
    apiVersion: '1.0.0',
    maxFileSize: '10MB',
    enableRegistration: true,
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // Save to localStorage for demo
    localStorage.setItem('adminConfig', JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {saved && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-700">
          ✓ Configuration sauvegardée avec succès
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Paramètres Généraux
        </h3>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Nom du site</label>
          <Input
            value={config.siteName}
            onChange={e => setConfig({ ...config, siteName: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Version API</label>
          <Input
            value={config.apiVersion}
            onChange={e => setConfig({ ...config, apiVersion: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Taille maximale des fichiers</label>
          <Input
            value={config.maxFileSize}
            onChange={e => setConfig({ ...config, maxFileSize: e.target.value })}
          />
        </div>

        <div>
          <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={config.enableRegistration}
              onChange={e => setConfig({ ...config, enableRegistration: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="font-semibold text-slate-700">Permettre l'inscription des nouveaux utilisateurs</span>
          </label>
        </div>

        <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
          Enregistrer la configuration
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          Mode Maintenance
        </h3>

        <label className="flex items-center gap-3 p-4 border-2 border-orange-200 bg-orange-50 rounded-lg cursor-pointer">
          <input
            type="checkbox"
            checked={config.maintenanceMode}
            onChange={e => setConfig({ ...config, maintenanceMode: e.target.checked })}
            className="w-5 h-5"
          />
          <span className="font-semibold text-orange-700">Activer le mode maintenance</span>
        </label>

        {config.maintenanceMode && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-sm text-orange-700">
            ⚠️ Le site sera indisponible pour les utilisateurs standards. Les administrateurs auront toujours accès.
          </div>
        )}

        <Button
          onClick={handleSave}
          className={`w-full ${
            config.maintenanceMode
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {config.maintenanceMode ? 'Mode Maintenance ACTIF' : 'Mode Maintenance OFF'}
        </Button>
      </div>

      <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 space-y-4">
        <h3 className="font-bold text-slate-800">Informations Système</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-600 font-semibold">Base de données</p>
            <p className="text-slate-700">Base44 Studio</p>
          </div>
          <div>
            <p className="text-slate-600 font-semibold">Authentification</p>
            <p className="text-slate-700">OAuth 2.0</p>
          </div>
          <div>
            <p className="text-slate-600 font-semibold">Paiements</p>
            <p className="text-slate-700">GeniusPay CI</p>
          </div>
          <div>
            <p className="text-slate-600 font-semibold">Environnement</p>
            <p className="text-slate-700">Production</p>
          </div>
        </div>
      </div>
    </div>
  );
}