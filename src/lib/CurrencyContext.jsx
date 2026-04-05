import { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

export const CURRENCIES = [
  { code: 'XOF', symbol: 'FCFA', name: '🇨🇮 FCFA (XOF)', rate: 1 },
  { code: 'EUR', symbol: '€', name: '🇪🇺 Euro (EUR)', rate: 0.00152 },
  { code: 'USD', symbol: '$', name: '🇺🇸 Dollar (USD)', rate: 0.00164 },
  { code: 'GBP', symbol: '£', name: '🇬🇧 Livre (GBP)', rate: 0.00129 },
  { code: 'NGN', symbol: '₦', name: '🇳🇬 Naira (NGN)', rate: 2.54 },
  { code: 'GHS', symbol: 'GH₵', name: '🇬🇭 Cedi (GHS)', rate: 0.026 },
  { code: 'MAD', symbol: 'DH', name: '🇲🇦 Dirham (MAD)', rate: 0.0166 },
];

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem('currency');
    return CURRENCIES.find(c => c.code === saved) || CURRENCIES[0];
  });

  useEffect(() => {
    localStorage.setItem('currency', currency.code);
  }, [currency]);

  const formatPrice = (amountInXOF) => {
    if (!amountInXOF && amountInXOF !== 0) return '';
    const converted = amountInXOF * currency.rate;
    if (currency.code === 'XOF') {
      return `${Math.round(converted).toLocaleString('fr-FR')} ${currency.symbol}`;
    }
    return `${converted.toFixed(2)} ${currency.symbol}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, currencies: CURRENCIES }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within CurrencyProvider');
  return context;
};