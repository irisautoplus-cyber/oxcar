import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function SalesChart({ products, deliveries }) {
  // Generate monthly data for the past 6 months
  const generateMonthlyData = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.push({
        month: date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
        date,
      });
    }

    return months.map(({ month, date }) => {
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const monthProducts = products.filter(p => {
        const pDate = new Date(p.created_date);
        return pDate >= startOfMonth && pDate <= endOfMonth;
      }).length;

      const monthDeliveries = deliveries.filter(d => {
        const dDate = new Date(d.created_date);
        return dDate >= startOfMonth && dDate <= endOfMonth;
      }).length;

      // Simulate revenue (in reality, would come from order data)
      const monthRevenue = monthDeliveries * 15000;

      return {
        month,
        produits: monthProducts,
        livraisons: monthDeliveries,
        revenus: monthRevenue / 1000, // in thousands
      };
    });
  };

  const data = generateMonthlyData();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
      <div className="space-y-6">
        {/* Sales Chart */}
        <div>
          <h2 className="font-bold text-slate-800 mb-4">Ventes mensuelles</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value) => [value, '']}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="produits" fill="#3b82f6" name="Produits" radius={[8, 8, 0, 0]} />
              <Bar dataKey="livraisons" fill="#10b981" name="Livraisons" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Chart */}
        <div>
          <h2 className="font-bold text-slate-800 mb-4">Revenus mensuels (k FCFA)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value) => [`${value}k`, 'Revenus']}
              />
              <Line
                type="monotone"
                dataKey="revenus"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ fill: '#f59e0b', r: 5 }}
                activeDot={{ r: 7 }}
                name="Revenus"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}