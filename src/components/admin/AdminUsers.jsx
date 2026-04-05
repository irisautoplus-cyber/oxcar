import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, Shield, User, Mail, Calendar, Activity } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const { data: users = [], refetch } = useQuery({
    queryKey: ['admin-users-list'],
    queryFn: () => base44.asServiceRole.entities.User.list('-created_date', 500)
  });

  const { data: userStats = {} } = useQuery({
    queryKey: ['admin-user-stats', selectedUser?.id],
    queryFn: async () => {
      if (!selectedUser) return {};
      const [products, services, subscriptions, wallets] = await Promise.all([
        base44.asServiceRole.entities.Product.filter({ seller_name: selectedUser.full_name }),
        base44.asServiceRole.entities.Service.filter({ provider_name: selectedUser.full_name }),
        base44.asServiceRole.entities.UserSubscription.filter({ user_email: selectedUser.email }),
        base44.asServiceRole.entities.Wallet.filter({ user_email: selectedUser.email }),
      ]);
      return {
        products: products?.length || 0,
        services: services?.length || 0,
        subscriptions: subscriptions?.[0] || null,
        wallet: wallets?.[0] || null,
      };
    },
    enabled: !!selectedUser,
  });

  const filtered = users.filter(u =>
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleChangeRole = async (userEmail, newRole) => {
    try {
      await base44.asServiceRole.entities.User.update(userEmail, { role: newRole });
      refetch();
      alert(`Rôle changé en ${newRole}`);
    } catch (error) {
      alert('Erreur: ' + error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* User list */}
      <div className="lg:col-span-2 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Chercher par email ou nom..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 divide-y max-h-96 overflow-y-auto">
          {filtered.map(u => (
            <div
              key={u.id}
              onClick={() => setSelectedUser(u)}
              className={`p-4 cursor-pointer transition-colors ${
                selectedUser?.id === u.id
                  ? 'bg-blue-50 border-l-4 border-blue-500'
                  : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-800 truncate">{u.full_name}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      u.role === 'admin'
                        ? 'bg-red-100 text-red-700 font-semibold'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{u.email}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(u.created_date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-500 text-center">{filtered.length} utilisateurs</p>
      </div>

      {/* User details */}
      {selectedUser && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 h-fit">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <User className="w-4 h-4" />
            {selectedUser.full_name}
          </h3>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-slate-500 font-semibold mb-1">Email</p>
              <p className="text-slate-700 break-all">{selectedUser.email}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500 font-semibold mb-1">Rôle</p>
              <select
                value={selectedUser.role}
                onChange={e => handleChangeRole(selectedUser.email, e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
              >
                <option value="user">Utilisateur</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>

            <div>
              <p className="text-xs text-slate-500 font-semibold mb-1">Inscrit le</p>
              <p className="text-slate-700 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(selectedUser.created_date).toLocaleDateString('fr-FR')}
              </p>
            </div>

            {userStats.wallet && (
              <>
                <div>
                  <p className="text-xs text-slate-500 font-semibold mb-1">Solde Wallet</p>
                  <p className="text-slate-700">{(userStats.wallet.balance || 0).toLocaleString('fr-FR')} FCFA</p>
                </div>
              </>
            )}

            {userStats.subscriptions && (
              <div>
                <p className="text-xs text-slate-500 font-semibold mb-1">Abonnement</p>
                <p className="text-slate-700 capitalize">{userStats.subscriptions.subscription_type}</p>
              </div>
            )}

            <div>
              <p className="text-xs text-slate-500 font-semibold mb-2">Activité</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-blue-50 p-2 rounded">
                  <p className="text-blue-600 font-bold">{userStats.products}</p>
                  <p className="text-blue-600">Produits</p>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <p className="text-green-600 font-bold">{userStats.services}</p>
                  <p className="text-green-600">Services</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}