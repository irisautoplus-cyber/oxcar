import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Upload, Check, AlertCircle, Loader2, Camera, FileText } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function KYCVerificationModal({ open, onClose, onSuccess }) {
  const [step, setStep] = useState(1); // 1=Info, 2=Document, 3=Selfie, 4=Processing
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    id_type: 'national_id',
    identity_image_url: null,
    selfie_image_url: null
  });

  const handleInputChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    
    try {
      setLoading(true);
      const uploadRes = await base44.integrations.Core.UploadFile({ file });
      handleInputChange(field, uploadRes.file_url);
    } catch (err) {
      setError(`Erreur upload: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.full_name || !form.phone || !form.address || !form.identity_image_url || !form.selfie_image_url) {
      setError('Tous les champs sont requis');
      return;
    }

    setStep(4);
    setLoading(true);
    setError(null);

    try {
      const response = await base44.functions.invoke('verifyKYCWithVision', {
        full_name: form.full_name,
        phone: form.phone,
        address: form.address,
        id_type: form.id_type,
        identity_image_url: form.identity_image_url,
        selfie_image_url: form.selfie_image_url
      });

      if (response.data.success) {
        setSuccess(true);
        onSuccess?.();
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setError(response.data.error || 'Vérification échouée');
        setStep(3);
      }
    } catch (err) {
      setError(err.message || 'Erreur vérification');
      setStep(3);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Vérification KYC</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="font-bold text-slate-800 mb-2">Vérification réussie!</h3>
            <p className="text-sm text-slate-600">Votre compte est maintenant vérifié.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Progress */}
            <div className="flex gap-2">
              {[1, 2, 3].map(s => (
                <div
                  key={s}
                  className={`flex-1 h-1 rounded-full transition-colors ${
                    step >= s ? 'bg-orange-500' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>

            {/* Step 1: Info */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <Label>Nom complet *</Label>
                  <Input
                    value={form.full_name}
                    onChange={(e) => handleInputChange('full_name', e.target.value)}
                    placeholder="Ex: Jean Dupont"
                  />
                </div>
                <div>
                  <Label>Téléphone *</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Ex: +225 07 XX XX XX XX"
                  />
                </div>
                <div>
                  <Label>Adresse *</Label>
                  <Input
                    value={form.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Ex: Rue de la Paix, Abidjan"
                  />
                </div>
                <div>
                  <Label>Type de document *</Label>
                  <select
                    value={form.id_type}
                    onChange={(e) => handleInputChange('id_type', e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="national_id">Carte d'identité nationale</option>
                    <option value="passport">Passeport</option>
                    <option value="driver_license">Permis de conduire</option>
                  </select>
                </div>
                <Button
                  onClick={() => setStep(2)}
                  className="w-full bg-orange-500 hover:bg-orange-600"
                >
                  Continuer →
                </Button>
              </div>
            )}

            {/* Step 2: Document */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1">Document d'identité</h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Téléchargez une photo claire du {form.id_type === 'national_id' ? 'carte d\'identité' : form.id_type === 'passport' ? 'passeport' : 'permis de conduire'}
                  </p>
                </div>

                {form.identity_image_url ? (
                  <div className="border-2 border-green-200 rounded-lg p-3 bg-green-50">
                    <p className="text-sm text-green-700 flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Document chargé ✓
                    </p>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-orange-400 transition-colors">
                    <Upload className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm text-slate-600">Cliquez pour télécharger</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload('identity_image_url', e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                )}

                {loading && <p className="text-sm text-slate-500 text-center">Upload en cours...</p>}

                <div className="flex gap-2">
                  <Button
                    onClick={() => setStep(1)}
                    variant="outline"
                    className="flex-1"
                  >
                    ← Retour
                  </Button>
                  <Button
                    onClick={() => setStep(3)}
                    disabled={!form.identity_image_url}
                    className="flex-1 bg-orange-500 hover:bg-orange-600"
                  >
                    Continuer →
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Selfie */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Camera className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1">Photo d'identité</h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Prenez un selfie clair montrant votre visage
                  </p>
                </div>

                {form.selfie_image_url ? (
                  <div className="border-2 border-green-200 rounded-lg p-3 bg-green-50">
                    <p className="text-sm text-green-700 flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Selfie chargé ✓
                    </p>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-orange-400 transition-colors">
                    <Camera className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm text-slate-600">Cliquez pour télécharger</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload('selfie_image_url', e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                )}

                {loading && <p className="text-sm text-slate-500 text-center">Upload en cours...</p>}

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-800">{error}</p>
                      <p className="text-xs text-red-700 mt-1">Essayez avec une meilleure photo.</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={() => setStep(2)}
                    variant="outline"
                    className="flex-1"
                  >
                    ← Retour
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!form.selfie_image_url || loading}
                    className="flex-1 bg-orange-500 hover:bg-orange-600"
                  >
                    Vérifier →
                  </Button>
                </div>
              </div>
            )}

            {/* Step 4: Processing */}
            {step === 4 && (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-orange-500 mx-auto mb-3" />
                <p className="text-sm text-slate-600">Vérification en cours...</p>
                <p className="text-xs text-slate-500 mt-2">
                  OpenAI analyse vos documents
                </p>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}