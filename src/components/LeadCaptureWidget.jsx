import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Send, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const categoryConfig = {
  acheteur: { label: '🛒 Acheteur', color: 'from-blue-500 to-blue-600' },
  vendeur: { label: '📦 Vendeur', color: 'from-green-500 to-green-600' },
  prestataire: { label: '🔧 Prestataire', color: 'from-purple-500 to-purple-600' }
};

export default function LeadCaptureWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', category: 'acheteur', message: '', country: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.entities.Lead.create({
        ...form,
        country: form.country || 'Non spécifié'
      });
      setSuccess(true);
      setForm({ name: '', email: '', phone: '', category: 'acheteur', message: '', country: '' });
      setTimeout(() => {
        setSuccess(false);
        setIsOpen(false);
      }, 3000);
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de l\'envoi. Essayez de nouveau.');
    }
    setLoading(false);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-24 left-6 z-40 w-80 max-w-[calc(100vw-48px)]">
        
        {/* Closed State */}
        














        














        

        {/* Expanded Form */}
        {isOpen &&
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          
            {/* Header */}
            










          

            {/* Success Message */}
            {success &&
          <div className="bg-green-50 border-b border-green-200 p-4 text-green-700 text-sm font-medium text-center">
                ✓ Merci! Nous vous contactons bientôt.
              </div>
          }

            {/* Form */}
            




















































































          
          </motion.div>
        }
      </motion.div>
    </AnimatePresence>);

}