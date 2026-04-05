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


const CATEGORIES = ['électronique', 'mode', 'alimentation', 'maison', 'beauté', 'sport', 'autre'];

export default function AddProductModal({ onClose }) {
  const [form, setForm] = useState({ 
    name: '', 
    description: '', 
    price: '', 
    category: 'autre', 
    seller_name: '', 
    seller_location: '', 
    contact_email: '', 
    delivery_available: false, 
    is_featured: false,
    stock: '1',
    image_url: ''
  });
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
    const result = await checkAndDeductCredits('publish_product', user.email);
    if (result.success) {
      setLoading(true);
      await base44.entities.Product.create({ 
        ...form, 
        price: parseFloat(form.price),
        stock: parseInt(form.stock) || 1,
        seller_name: form.seller_name || user.full_name,
        seller_location: form.seller_location || user.country || 'Non spécifié',
        contact_email: form.contact_email || user.email,
        rating: 5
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
        mode: 'product_description',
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
            <DialogTitle>Ajouter un produit</DialogTitle>
          </DialogHeader>
          {user && (
            <KYCGate userEmail={user.email}>
              <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label>Nom du produit *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} required /></div>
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
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Prix (FCFA) *</Label><Input type="number" value={form.price} onChange={e => set('price', e.target.value)} required /></div>
              <div><Label>Stock</Label><Input type="number" min="1" value={form.stock} onChange={e => set('stock', e.target.value)} /></div>
            </div>
            <div>
              <Label>Catégorie</Label>
              <Select value={form.category} onValueChange={v => set('category', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Vendeur</Label><Input value={form.seller_name} onChange={e => set('seller_name', e.target.value)} placeholder="Nom du vendeur" /></div>
            <div><Label>Localisation</Label><Input value={form.seller_location} onChange={e => set('seller_location', e.target.value)} placeholder="Ville, quartier..." /></div>
            <div><Label>Email de contact</Label><Input type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} /></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="delivery" checked={form.delivery_available} onChange={e => set('delivery_available', e.target.checked)} className="rounded" />
              <Label htmlFor="delivery">Livraison disponible</Label>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="featured" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)} className="rounded" />
              <Label htmlFor="featured">Mettre en vedette</Label>
            </div>
            <div>
              <Label>Image du produit</Label>
              {form.image_url ? (
                <div className="mt-2 relative">
                  <img src={form.image_url} alt="Produit" className="w-full h-32 object-cover rounded-lg" />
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
              <Button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600">{loading ? 'Enregistrement...' : 'Ajouter'}</Button>
            </div>
              </form>
              </KYCGate>
              )}
        </DialogContent>
      </Dialog>

      {showCreditsModal && wallet && (
        <CreditsConfirmModal
          actionType="publish_product"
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