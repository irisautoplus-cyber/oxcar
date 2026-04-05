import { useCurrency, CURRENCIES } from '@/lib/CurrencyContext';
import { Coins } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <Select value={currency.code} onValueChange={(code) => setCurrency(CURRENCIES.find(c => c.code === code))}>
      <SelectTrigger className="w-36 bg-white border-slate-200">
        <Coins className="w-4 h-4 mr-2 shrink-0" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CURRENCIES.map(({ code, name }) => (
          <SelectItem key={code} value={code}>{name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}