import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Wand2, Loader2, Upload, X } from 'lucide-react';
import CreditsConfirmModal from './CreditsConfirmModal';
import { useCreditsCheck } from '@/hooks/useCreditsCheck';
import KYCGate from './KYCGate';

const CATEGORIES = ['livraison', 'installation', 'réparation', 'nettoyage', 'plomberie', 'électricité', 'informatique', 'autre'];

export default function AddServiceModal({ onClose }) {
  const [form, setForm] = useState({ name: '', description: '', price_min: '', price_max: '', category: 'autre', provider_name: '', provider_location: '', contact_email: '', contact_phone: '', availability: 'disponible', image_url: null });
  const [loading, setLoading] = useState(false);
  const [showCreditsModal, setShowCreditsModal] = useState(false);
  const [wallet, setWallet] = useState(null);
  const [user, setUser] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const { checkAndDeductCredits, loading: creditsLoading } = useCreditsCheck();
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const currentUser = await base44.auth.me();
    if (!currentUser) {
      await base44.auth.redirectToLogin();
      return;
    }
    const user = currentUser;

    const userWallet = await base44.entities.Wallet.filter({ user_email: user.email }).then(w => w?.[0]);
    setWallet(userWallet);
    setShowCreditsModal(true);
  };

  const handleConfirm = async () => {
    const user = await base44.auth.me();
    const result = await checkAndDeductCredits('publish_service', user.email);
    if (result.success) {
      setLoading(true);
      await base44.entities.Service.create({
        ...form,
        price_min: form.price_min ? parseFloat(form.price_min) : undefined,
        price_max: form.price_max ? parseFloat(form.price_max) : undefined,
      });
      setShowCreditsModal(false);
      onClose();
    }
  };

  const handleAISuggest = async () => {
    if (!form.name) return;
    setAiLoading(true);
    try {
      const response = await base44.functions.invoke('chatgpt', {
        mode: 'service_description',
        data: { name: form.name, category: form.category }
      });
      if (response.data.success) {
        set('description', response.data.content);
      }
    } catch (err) {
      console.error('AI error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <>
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Proposer un service</DialogTitle>
          </DialogHeader>
          {user && (
            <KYCGate userEmail={user.email}>
              <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label>Nom du service *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} required /></div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Description</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleAISuggest}
                  disabled={!form.name || aiLoading}
                  className="text-xs gap-1 text-green-600 hover:bg-green-50"
                >
                  {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                  {aiLoading ? 'ChatGPT...' : '✨ Générer avec ChatGPT'}
                </Button>
              </div>
              <Textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} />
            </div>
            <div><Label>Prestataire *</Label><Input value={form.provider_name} onChange={e => set('provider_name', e.target.value)} required /></div>
            <div><Label>Localisation</Label><Input value={form.provider_location} onChange={e => set('provider_location', e.target.value)} placeholder="Ville, quartier..." /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Prix min (FCFA)</Label><Input type="number" value={form.price_min} onChange={e => set('price_min', e.target.value)} /></div>
              <div><Label>Prix max (FCFA)</Label><Input type="number" value={form.price_max} onChange={e => set('price_max', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Catégorie</Label>
                <Select value={form.category} onValueChange={v => set('category', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Disponibilité</Label>
                <Select value={form.availability} onValueChange={v => set('availability', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="disponible">Disponible</SelectItem>
                    <SelectItem value="occupé">Occupé</SelectItem>
                    <SelectItem value="sur_rendez_vous">Sur RDV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Email</Label><Input type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} /></div>
            <div><Label>Téléphone</Label><Input value={form.contact_phone} onChange={e => set('contact_phone', e.target.value)} /></div>
            <div>
              <Label>Image du service</Label>
              {form.image_url ? (
                <div className="mt-2 relative">
                  <img src={form.image_url} alt="Service" className="w-full h-32 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => set('image_url', null)}
                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="mt-2 flex flex-col items-center gap-2 p-4 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-orange-400 transition-colors">
                  <Upload className="w-6 h-6 text-slate-400" />
                  <span className="text-sm text-slate-600">Cliquez pour télécharger une image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setLoading(true);
                        const res = await base44.integrations.Core.UploadFile({ file });
                        set('image_url', res.file_url);
                        setLoading(false);
                      }
                    }}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
              <Button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600">{loading ? 'Publication...' : 'Publier'}</Button>
            </div>
              </form>
            </KYCGate>
          )}
        </DialogContent>
      </Dialog>

      {showCreditsModal && wallet && (
        <CreditsConfirmModal
          actionType="publish_service"
          cost={100}
          currentBalance={wallet.balance}
          onConfirm={handleConfirm}
          onCancel={() => setShowCreditsModal(false)}
          loading={creditsLoading}
          insufficient={wallet.balance < 100}
        />
      )}
    </>
  );
}