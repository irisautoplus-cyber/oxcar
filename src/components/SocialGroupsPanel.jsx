import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Facebook, MessageCircle, Link2, Plus, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

const platformIcons = {
  facebook: { icon: Facebook, color: 'text-blue-600', bg: 'bg-blue-50' },
  whatsapp: { icon: MessageCircle, color: 'text-green-600', bg: 'bg-green-50' },
  telegram: { icon: Link2, color: 'text-blue-500', bg: 'bg-blue-50' }
};

export default function SocialGroupsPanel() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ platform: 'facebook', name: '', url: '', description: '' });
  const [isAdmin, setIsAdmin] = useState(false);
  const queryClient = useQueryClient();

  // Check admin
  useState(async () => {
    const user = await base44.auth.me();
    setIsAdmin(user?.role === 'admin');
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['social-groups'],
    queryFn: () => base44.entities.SocialGroup.filter({ is_active: true })
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.SocialGroup.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-groups'] });
      setFormData({ platform: 'facebook', name: '', url: '', description: '' });
      setShowForm(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SocialGroup.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['social-groups'] })
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Admin Controls */}
      {isAdmin && (
        <div className="flex gap-2 mb-4">
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-500 hover:bg-purple-600 text-white gap-2"
          >
            <Plus className="w-4 h-4" /> Ajouter un groupe
          </Button>
        </div>
      )}

      {/* Add Group Form */}
      {showForm && isAdmin && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-50 rounded-lg p-4 border border-slate-200 space-y-3"
        >
          <select
            value={formData.platform}
            onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          >
            <option value="facebook">Facebook</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="telegram">Telegram</option>
          </select>

          <Input
            placeholder="Nom du groupe"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <Input
            placeholder="URL du groupe"
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            required
          />

          <Input
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex gap-2">
            <Button
              onClick={handleSubmit}
              disabled={!formData.name || !formData.url}
              className="flex-1 bg-purple-500"
            >
              Ajouter
            </Button>
            <Button
              onClick={() => setShowForm(false)}
              variant="outline"
              className="flex-1"
            >
              Annuler
            </Button>
          </div>
        </motion.div>
      )}

      {/* Groups List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => {
          const config = platformIcons[group.platform];
          const Icon = config.icon;
          return (
            <motion.a
              key={group.id}
              href={group.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              className={`${config.bg} rounded-lg p-4 border border-slate-200 hover:shadow-lg transition-all cursor-pointer`}
            >
              <div className="flex items-start justify-between mb-2">
                <Icon className={`w-6 h-6 ${config.color}`} />
                {isAdmin && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      deleteMutation.mutate(group.id);
                    }}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <h3 className="font-bold text-slate-800 mb-1">{group.name}</h3>
              <p className="text-sm text-slate-600 mb-3">{group.description}</p>
              <div className="text-xs text-slate-500">
                👥 {group.member_count} membres
              </div>
            </motion.a>
          );
        })}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-8 text-slate-400">
          <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>Aucun groupe social configuré</p>
        </div>
      )}
    </div>
  );
}