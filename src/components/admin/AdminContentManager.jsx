import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Pencil, Trash2, Ban, Coins, Search, X, Save, ChevronDown, Package, Wrench, TrendingUp, Zap } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

const TABS = [
  { id: 'products', label: '📦 Produits', entity: 'Product', nameField: 'name', ownerField: 'contact_email' },
  { id: 'services', label: '🔧 Services', entity: 'Service', nameField: 'name', ownerField: 'contact_email' },
  { id: 'opportunities', label: '💼 Opportunités', entity: 'Opportunity', nameField: 'title', ownerField: 'contact_email' },
  { id: 'flashsales', label: '⚡ Ventes Flash', entity: 'FlashSale', nameField: 'product_name', ownerField: 'contact_email' },
];

function EditAnnouncementModal({ item, entity, nameField, onClose, onSaved }) {
  const [form, setForm] = useState({ ...item });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await base44.asServiceRole.entities[entity].update(item.id, form);
    onSaved();
    onClose();
    setSaving(false);
  };

  const fields = Object.entries(form).filter(([k]) =>
    !['id', 'created_date', 'updated_date', 'created_by'].includes(k)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-slate-800 text-lg">Modifier l'annonce</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="overflow-y-auto p-5 space-y-3 flex-1">
          {fields.map(([key, value]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-500 mb-1 capitalize">{key.replace(/_/g, ' ')}</label>
              {typeof value === 'boolean' ? (
                <select
                  value={String(value)}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value === 'true' }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="true">Oui</option>
                  <option value="false">Non</option>
                </select>
              ) : typeof value === 'number' ? (
                <input
                  type="number"
                  value={value ?? ''}
                  onChange={e => setForm(f => ({ ...f, [key]: parseFloat(e.target.value) || 0 }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              ) : (
                <input
                  type="text"
                  value={value ?? ''}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
              )}
            </div>
          ))}
        </div>
        <div className="p-5 border-t flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Annuler</Button>
          <Button onClick={handleSave} disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-600">
            {saving ? 'Sauvegarde...' : <><Save className="w-4 h-4 mr-1" />Sauvegarder</>}
          </Button>
        </div>
      </div>
    </div>
  );
}

function AddCreditsModal({ user, onClose, onDone }) {
  const [amount, setAmount] = useState(10);
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    setSaving(true);
    const wallets = await base44.asServiceRole.entities.Wallet.filter({ user_email: user.email });
    if (wallets?.[0]) {
      const w = wallets[0];
      await base44.asServiceRole.entities.Wallet.update(w.id, {
        balance: (w.balance || 0) + amount,
        total_earned: (w.total_earned || 0) + amount,
      });
    } else {
      await base44.asServiceRole.entities.Wallet.create({
        user_email: user.email,
        balance: amount,
        total_earned: amount,
        total_spent: 0,
      });
    }
    await base44.asServiceRole.entities.TokenTransaction.create({
      user_email: user.email,
      token_type: 'loyalty_points',
      transaction_type: 'earn',
      amount,
      description: `✅ Crédits ajoutés par l'admin`,
      balance_after: amount,
      status: 'completed',
    });
    onDone();
    onClose();
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Coins className="w-5 h-5 text-orange-500" /> Ajouter des crédits
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-sm text-slate-500 mb-4">Utilisateur : <span className="font-semibold text-slate-700">{user.full_name}</span></p>
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-500 mb-1">Montant de crédits</label>
          <input
            type="number"
            min="1"
            value={amount}
            onChange={e => setAmount(parseInt(e.target.value) || 1)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2 mb-5">
          {[5, 10, 20, 50, 100].map(v => (
            <button key={v} onClick={() => setAmount(v)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${amount === v ? 'bg-orange-500 text-white border-orange-500' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              +{v}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Annuler</Button>
          <Button onClick={handleAdd} disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-600">
            {saving ? 'Traitement...' : `Ajouter ${amount} crédits`}
          </Button>
        </div>
      </div>
    </div>
  );
}

function BlockUserModal({ user, onClose, onDone }) {
  const [reason, setReason] = useState('spam');
  const [permanent, setPermanent] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleBlock = async () => {
    setSaving(true);
    await base44.asServiceRole.entities.BlockedUser.create({
      user_email: user.email,
      user_name: user.full_name,
      reason,
      is_permanent: permanent,
      violation_count: 1,
      unblock_date: permanent ? null : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
    onDone();
    onClose();
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-red-700 text-lg flex items-center gap-2">
            <Ban className="w-5 h-5" /> Bloquer l'utilisateur
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-sm text-slate-500 mb-4">Utilisateur : <span className="font-semibold text-slate-700">{user.full_name}</span></p>
        <div className="mb-3">
          <label className="block text-xs font-semibold text-slate-500 mb-1">Raison</label>
          <select value={reason} onChange={e => setReason(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            <option value="spam">Spam</option>
            <option value="fraud">Fraude</option>
            <option value="harassment">Harcèlement</option>
            <option value="violence">Violence</option>
            <option value="hate_speech">Discours haineux</option>
            <option value="illegal_content">Contenu illégal</option>
            <option value="other">Autre</option>
          </select>
        </div>
        <div className="flex items-center gap-2 mb-5">
          <input type="checkbox" id="permanent" checked={permanent} onChange={e => setPermanent(e.target.checked)} className="rounded" />
          <label htmlFor="permanent" className="text-sm text-slate-600">Blocage permanent</label>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">Annuler</Button>
          <Button onClick={handleBlock} disabled={saving} className="flex-1 bg-red-500 hover:bg-red-600 text-white">
            {saving ? 'Traitement...' : 'Bloquer'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Section Annonces ───────────────────────────────────────────────────────
function AnnouncementsSection() {
  const [activeTab, setActiveTab] = useState('products');
  const [search, setSearch] = useState('');
  const [editItem, setEditItem] = useState(null);
  const queryClient = useQueryClient();

  const tab = TABS.find(t => t.id === activeTab);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-content', activeTab],
    queryFn: () => base44.asServiceRole.entities[tab.entity].list('-created_date', 50),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.asServiceRole.entities[tab.entity].delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-content', activeTab] }),
  });

  const filtered = items.filter(i =>
    (i[tab.nameField] || '').toLowerCase().includes(search.toLowerCase()) ||
    (i[tab.ownerField] || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${activeTab === t.id ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input placeholder="Rechercher une annonce..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-slate-400">Chargement...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-slate-400">Aucune annonce trouvée</div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filtered.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-3 gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800 text-sm truncate">{item[tab.nameField]}</p>
                <p className="text-xs text-slate-400 truncate">{item[tab.ownerField]}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setEditItem(item)}
                  className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => { if (confirm('Supprimer cette annonce ?')) deleteMutation.mutate(item.id); }}
                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editItem && (
        <EditAnnouncementModal
          item={editItem} entity={tab.entity} nameField={tab.nameField}
          onClose={() => setEditItem(null)}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ['admin-content', activeTab] })}
        />
      )}
    </div>
  );
}

// ─── Section Utilisateurs ───────────────────────────────────────────────────
function UsersManagementSection() {
  const [search, setSearch] = useState('');
  const [creditUser, setCreditUser] = useState(null);
  const [blockUser, setBlockUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-all-users'],
    queryFn: () => base44.asServiceRole.entities.User.list('-created_date', 100),
  });

  const { data: blockedUsers = [] } = useQuery({
    queryKey: ['blocked-users-list'],
    queryFn: () => base44.asServiceRole.entities.BlockedUser.list('-created_date', 200),
  });

  const deleteMutation = useMutation({
    mutationFn: async (user) => {
      // Supprimer wallet
      const wallets = await base44.asServiceRole.entities.Wallet.filter({ user_email: user.email });
      for (const w of wallets) await base44.asServiceRole.entities.Wallet.delete(w.id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-all-users'] }),
  });

  const unblockMutation = useMutation({
    mutationFn: async (userEmail) => {
      const blocks = await base44.asServiceRole.entities.BlockedUser.filter({ user_email: userEmail });
      for (const b of blocks) await base44.asServiceRole.entities.BlockedUser.delete(b.id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['blocked-users-list'] }),
  });

  const isBlocked = (email) => blockedUsers.some(b => b.user_email === email);

  const filtered = users.filter(u =>
    (u.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input placeholder="Rechercher un utilisateur..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-slate-400">Chargement...</div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filtered.map(u => (
            <div key={u.id} className={`flex items-center justify-between rounded-lg px-4 py-3 gap-3 ${isBlocked(u.email) ? 'bg-red-50 border border-red-200' : 'bg-slate-50'}`}>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-800 text-sm truncate">{u.full_name}</p>
                  {u.role === 'admin' && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-bold">Admin</span>}
                  {isBlocked(u.email) && <span className="text-[10px] bg-red-200 text-red-700 px-1.5 py-0.5 rounded-full font-bold">Bloqué</span>}
                </div>
                <p className="text-xs text-slate-400 truncate">{u.email}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setCreditUser(u)} title="Ajouter crédits"
                  className="p-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 transition-colors">
                  <Coins className="w-3.5 h-3.5" />
                </button>
                {isBlocked(u.email) ? (
                  <button onClick={() => unblockMutation.mutate(u.email)} title="Débloquer"
                    className="p-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-600 transition-colors">
                    <Ban className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button onClick={() => setBlockUser(u)} title="Bloquer"
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors">
                    <Ban className="w-3.5 h-3.5" />
                  </button>
                )}
                {u.role !== 'admin' && (
                  <button onClick={() => { if (confirm(`Supprimer ${u.full_name} ?`)) deleteMutation.mutate(u); }} title="Supprimer"
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {creditUser && (
        <AddCreditsModal user={creditUser} onClose={() => setCreditUser(null)}
          onDone={() => queryClient.invalidateQueries({ queryKey: ['admin-all-users'] })} />
      )}
      {blockUser && (
        <BlockUserModal user={blockUser} onClose={() => setBlockUser(null)}
          onDone={() => queryClient.invalidateQueries({ queryKey: ['blocked-users-list'] })} />
      )}
    </div>
  );
}

// ─── Composant principal ─────────────────────────────────────────────────────
export default function AdminContentManager() {
  const [section, setSection] = useState('announcements');

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
          <Shield className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h2 className="font-bold text-slate-800 text-lg">Gestion du contenu</h2>
          <p className="text-xs text-slate-400">Modifier, supprimer, créditer et bloquer</p>
        </div>
      </div>

      {/* Section switcher */}
      <div className="flex gap-2 mb-5">
        <button onClick={() => setSection('announcements')}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${section === 'announcements' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
          📋 Annonces
        </button>
        <button onClick={() => setSection('users')}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${section === 'users' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
          👥 Utilisateurs
        </button>
      </div>

      {section === 'announcements' ? <AnnouncementsSection /> : <UsersManagementSection />}
    </div>
  );
}

// Import manquant
function Shield({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}