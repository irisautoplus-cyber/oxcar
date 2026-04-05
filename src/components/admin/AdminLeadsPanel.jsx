import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Mail, Phone, Filter, Check, Trash2, Edit2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const categoryConfig = {
  acheteur: { label: '🛒 Acheteur', bg: 'bg-blue-100', text: 'text-blue-700' },
  vendeur: { label: '📦 Vendeur', bg: 'bg-green-100', text: 'text-green-700' },
  prestataire: { label: '🔧 Prestataire', bg: 'bg-purple-100', text: 'text-purple-700' },
};

export default function AdminLeadsPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [contactedFilter, setContactedFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [notes, setNotes] = useState('');
  const queryClient = useQueryClient();

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list('-created_date', 100)
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Lead.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setEditingId(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Lead.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] })
  });

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         lead.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || lead.category === categoryFilter;
    const matchesContacted = contactedFilter === 'all' ||
                            (contactedFilter === 'contacted' && lead.is_contacted) ||
                            (contactedFilter === 'not_contacted' && !lead.is_contacted);
    return matchesSearch && matchesCategory && matchesContacted;
  });

  const handleMarkContacted = (lead) => {
    updateMutation.mutate({ id: lead.id, data: { is_contacted: !lead.is_contacted } });
  };

  const handleSaveNotes = (id) => {
    updateMutation.mutate({ id, data: { notes } });
  };

  const handleDelete = (id) => {
    if (window.confirm('Supprimer ce lead?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Total</p>
          <p className="text-3xl font-bold text-slate-800">{leads.length}</p>
        </div>
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
          <p className="text-xs text-blue-600 font-semibold uppercase mb-1">Acheteurs</p>
          <p className="text-3xl font-bold text-blue-700">{leads.filter(l => l.category === 'acheteur').length}</p>
        </div>
        <div className="bg-green-50 rounded-xl border border-green-200 p-4">
          <p className="text-xs text-green-600 font-semibold uppercase mb-1">Vendeurs</p>
          <p className="text-3xl font-bold text-green-700">{leads.filter(l => l.category === 'vendeur').length}</p>
        </div>
        <div className="bg-purple-50 rounded-xl border border-purple-200 p-4">
          <p className="text-xs text-purple-600 font-semibold uppercase mb-1">Prestataires</p>
          <p className="text-3xl font-bold text-purple-700">{leads.filter(l => l.category === 'prestataire').length}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={async () => {
            if (window.confirm('Inviter tous les leads comme utilisateurs et envoyer des promos?')) {
              const res = await base44.functions.invoke('convertLeadsToUsers', {});
              alert(`Résultat: ${res.data.message}`);
            }
          }}
          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold text-sm"
        >
          ✉️ Inviter & Envoyer Promos
        </button>
        <button
          onClick={async () => {
            if (window.confirm('Envoyer toutes les promos/ventes flash/opportunités?')) {
              const res = await base44.functions.invoke('sendPromoToLeads', {});
              alert(`Résultat: ${res.data.message}`);
            }
          }}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold text-sm"
        >
          🎉 Envoyer Promos
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <p className="text-sm font-semibold text-slate-700">Filtres</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Input
            placeholder="Rechercher par nom ou email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">Toutes les catégories</option>
            <option value="acheteur">Acheteurs</option>
            <option value="vendeur">Vendeurs</option>
            <option value="prestataire">Prestataires</option>
          </select>
          <select
            value={contactedFilter}
            onChange={(e) => setContactedFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">Tous</option>
            <option value="contacted">Contactés</option>
            <option value="not_contacted">Non contactés</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Nom</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Catégorie</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Contact</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Pays</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Statut</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                    Aucun lead trouvé
                  </td>
                </tr>
              ) : (
                filteredLeads.map(lead => {
                  const config = categoryConfig[lead.category];
                  const isEditing = editingId === lead.id;
                  return (
                    <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{lead.name}</p>
                        <p className="text-xs text-slate-500">{lead.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${config.bg} ${config.text}`}>
                          {config.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          {lead.phone && (
                            <a href={`tel:${lead.phone}`} className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                              <Phone className="w-3 h-3" /> {lead.phone}
                            </a>
                          )}
                          <a href={`mailto:${lead.email}`} className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                            <Mail className="w-3 h-3" /> Email
                          </a>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {lead.country || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${lead.is_contacted ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {lead.is_contacted ? '✓ Contacté' : 'En attente'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleMarkContacted(lead)}
                            title={lead.is_contacted ? 'Marquer comme non contacté' : 'Marquer comme contacté'}
                            className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            <Check className={`w-4 h-4 ${lead.is_contacted ? 'text-green-600' : 'text-slate-400'}`} />
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(lead.id);
                              setNotes(lead.notes || '');
                            }}
                            title="Ajouter une note"
                            className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4 text-slate-500" />
                          </button>
                          <button
                            onClick={() => handleDelete(lead.id)}
                            title="Supprimer"
                            className="p-1.5 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes Modal */}
      {editingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg text-slate-800">Ajouter une note</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Vos notes internes..."
              rows="4"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setEditingId(null)} className="flex-1">
                Annuler
              </Button>
              <Button
                onClick={() => handleSaveNotes(editingId)}
                className="flex-1 bg-orange-500 hover:bg-orange-600"
              >
                Enregistrer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}