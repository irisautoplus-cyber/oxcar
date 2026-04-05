import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, X, Wand2, Loader2 } from 'lucide-react';
import KYCGate from './KYCGate';


const CATEGORIES = ['électronique', 'mode', 'alimentation', 'maison', 'beauté', 'sport', 'autre'];

export default function AddFlashSaleModal({ onClose }) {
  const [form, setForm] = useState({ product_name: '', description: '', original_price: '', sale_price: '', discount_percent: '', end_time: '', stock_remaining: '', category: 'autre', seller_name: '', contact_email: '', image_url: null });
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [user, setUser] = useState(null);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleAISuggest = async () => {
    if (!form.product_name) return;
    setAiLoading(true);
    try {
      const response = await base44.functions.invoke('chatgpt', {
        mode: 'flash_sale_description',
        data: { name: form.product_name, price: form.sale_price, discount: form.discount_percent }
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
    setLoading(true);
    await base44.entities.FlashSale.create({
      ...form,
      original_price: form.original_price ? parseFloat(form.original_price) : undefined,
      sale_price: parseFloat(form.sale_price),
      discount_percent: form.discount_percent ? parseFloat(form.discount_percent) : undefined,
      stock_remaining: form.stock_remaining ? parseInt(form.stock_remaining) : undefined,
      is_active: true,
    });
    onClose();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une vente flash ⚡</DialogTitle>
        </DialogHeader>
        {user && (
          <KYCGate userEmail={user.email}>
            <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>Nom du produit *</Label><Input value={form.product_name} onChange={e => set('product_name', e.target.value)} required /></div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Description</Label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleAISuggest}
                disabled={!form.product_name || aiLoading}
                className="text-xs gap-1 text-green-600 hover:bg-green-50"
              >
                {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                {aiLoading ? 'ChatGPT...' : '✨ Générer avec ChatGPT'}
              </Button>
            </div>
            <Textarea value={form.description} onChange={e => set('description', e.target.value)} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Prix original (FCFA)</Label><Input type="number" value={form.original_price} onChange={e => set('original_price', e.target.value)} /></div>
            <div><Label>Prix flash (FCFA) *</Label><Input type="number" value={form.sale_price} onChange={e => set('sale_price', e.target.value)} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Réduction (%)</Label><Input type="number" value={form.discount_percent} onChange={e => set('discount_percent', e.target.value)} /></div>
            <div><Label>Stock restant</Label><Input type="number" value={form.stock_remaining} onChange={e => set('stock_remaining', e.target.value)} /></div>
          </div>
          <div><Label>Fin de la vente *</Label><Input type="datetime-local" value={form.end_time} onChange={e => set('end_time', e.target.value)} required /></div>
          <div>
            <Label>Catégorie</Label>
            <Select value={form.category} onValueChange={v => set('category', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Vendeur</Label><Input value={form.seller_name} onChange={e => set('seller_name', e.target.value)} /></div>
          <div><Label>Email de contact</Label><Input type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} /></div>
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
            <Button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600">{loading ? 'Création...' : 'Créer'}</Button>
          </div>
            </form>
            </KYCGate>
            )}
      </DialogContent>
    </Dialog>
  );
}