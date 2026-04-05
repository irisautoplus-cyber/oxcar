import { useState } from 'react';
import { useTrialStatus } from '@/hooks/useTrialStatus';
import PremiumModal from './PremiumModal';

// Wraps any action button/element - blocks if trial expired
export default function PremiumGate({ children, className = '' }) {
  const { hasAccess, daysLeft, loading } = useTrialStatus();
  const [showModal, setShowModal] = useState(false);

  if (loading) return <div className={className}>{children}</div>;

  const handleClick = (e) => {
    if (!hasAccess) {
      e.preventDefault();
      e.stopPropagation();
      setShowModal(true);
    }
  };

  return (
    <>
      <div className={`relative ${className}`} onClick={handleClick} style={!hasAccess ? { cursor: 'pointer' } : {}}>
        {children}
        {!hasAccess && (
          <div className="absolute inset-0 rounded-lg bg-black/5 flex items-center justify-center pointer-events-none">
            <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">Premium</span>
          </div>
        )}
      </div>
      {showModal && <PremiumModal onClose={() => setShowModal(false)} daysLeft={daysLeft} />}
    </>
  );
}