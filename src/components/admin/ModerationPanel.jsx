import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { AlertTriangle, Trash2, Lock, Unlock, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ModerationPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  const { data: blockedUsers = [] } = useQuery({
    queryKey: ['blocked-users'],
    queryFn: () => base44.entities.BlockedUser.list('-created_date', 100)
  });

  const unblockMutation = useMutation({
    mutationFn: (id) => base44.entities.BlockedUser.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocked-users'] });
    }
  });

  const filteredUsers = blockedUsers.filter(u =>
    u.user_email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const reasonConfig = {
    violence: { label: 'Violence', color: 'bg-red-100', text: 'text-red-700' },
    spam: { label: 'Spam', color: 'bg-yellow-100', text: 'text-yellow-700' },
    harassment: { label: 'Harcèlement', color: 'bg-orange-100', text: 'text-orange-700' },
    fraud: { label: 'Fraude', color: 'bg-red-100', text: 'text-red-700' },
    hate_speech: { label: 'Discours haineux', color: 'bg-red-100', text: 'text-red-700' },
    illegal_content: { label: 'Contenu illégal', color: 'bg-red-100', text: 'text-red-700' },
    other: { label: 'Autre', color: 'bg-gray-100', text: 'text-gray-700' }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-red-500" /> Modération
        </h2>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <Input
          placeholder="Rechercher par email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredUsers.length === 0 ? (
        <div className="bg-green-50 rounded-xl border border-green-200 p-8 text-center">
          <MessageSquare className="w-12 h-12 mx-auto mb-3 text-green-300" />
          <p className="text-green-700 font-medium">Aucun utilisateur bloqué</p>
          <p className="text-sm text-green-600 mt-1">Les violations seront modérées automatiquement</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Email</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Raison</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Violations</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Type</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Déblocage</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.map(user => {
                const config = reasonConfig[user.reason] || reasonConfig.other;
                return (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{user.user_email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${config.color} ${config.text}`}>
                        {config.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-800">{user.violation_count}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                        user.is_permanent
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {user.is_permanent ? '🔒 Permanent' : '⏰ Temporaire'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {user.unblock_date && !user.is_permanent
                        ? new Date(user.unblock_date).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (window.confirm('Débloquer cet utilisateur?')) {
                            unblockMutation.mutate(user.id);
                          }
                        }}
                        className="flex items-center gap-1"
                      >
                        <Unlock className="w-3 h-3" /> Débloquer
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Système de modération automatique:</strong> Les messages violant l'éthique sont supprimés automatiquement. À partir de 3 violations ou pour les violations graves, l'utilisateur est bloqué (7 jours pour les violations mineures, permanent pour les graves).
        </p>
      </div>
    </div>
  );
}