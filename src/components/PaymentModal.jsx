import { X } from 'lucide-react';
import PaymentGateway from './PaymentGateway';

export default function PaymentModal({
  title,
  amount,
  description,
  type = 'topup',
  subscriptionId,
  onClose,
  onSuccess,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <PaymentGateway
            amount={amount}
            description={description}
            type={type}
            subscriptionId={subscriptionId}
            onSuccess={onSuccess}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}