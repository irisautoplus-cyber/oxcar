import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BarChart3, Download, TrendingUp, Package, DollarSign, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SalesChart from '../components/dashboard/SalesChart';
import AnalyticsCards from '../components/dashboard/AnalyticsCards';

export default function VendorDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    getUser();
  }, []);

  const { data: products = [] } = useQuery({
    queryKey: ['vendor-products', user?.email],
    queryFn: () => user ? base44.entities.Product.filter({ seller_name: user.full_name }, '-created_date', 100) : [],
    enabled: !!user,
  });

  const { data: deliveries = [] } = useQuery({
    queryKey: ['vendor-deliveries', user?.email],
    queryFn: () => user ? base44.entities.TaxiRequest.filter({ created_by: user.email }, '-created_date', 100) : [],
    enabled: !!user,
  });

  const { data: wallet } = useQuery({
    queryKey: ['wallet', user?.email],
    queryFn: () => user ? base44.entities.Wallet.filter({ user_email: user.email }).then(w => w?.[0]) : null,
    enabled: !!user,
  });

  const handleExportPDF = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await base44.functions.invoke('exportDashboardPDF', {
        user_email: user.email,
        user_name: user.full_name,
        products: products.length,
        deliveries: deliveries.length,
        revenue: wallet?.total_earned || 0,
      });
      
      if (response.data?.file_url) {
        const link = document.createElement('a');
        link.href = response.data.file_url;
        link.download = `tableau-bord-${user.full_name}-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Erreur lors de l\'export PDF');
    }
    setLoading(false);
  };

  if (!user) {
    return <div className="p-6 text-center text-slate-500">Chargement...</div>;
  }

  // Calculate metrics
  const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
  const activeProducts = products.filter(p => p.stock > 0).length;
  const completedDeliveries = deliveries.filter(d => d.status === 'terminée').length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 sticky top-0 z-20">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-8 h-8 text-blue-500" />
              Tableau de Bord Vendeur
            </h1>
            <p className="text-sm text-slate-500 mt-1">Statistiques et performances de votre activité</p>
          </div>
          <Button
            onClick={handleExportPDF}
            disabled={loading}
            className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2">
            <Download className="w-4 h-4" />
            {loading ? 'Export...' : 'Exporter PDF'}
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* KPI Cards */}
        <AnalyticsCards
          totalProducts={products.length}
          activeProducts={activeProducts}
          totalViews={totalViews}
          totalRevenue={wallet?.total_earned || 0}
          deliveriesCompleted={completedDeliveries}
          totalDeliveries={deliveries.length}
        />

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Sales Chart */}
          <div className="lg:col-span-2">
            <SalesChart products={products} deliveries={deliveries} />
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
            <h2 className="font-bold text-slate-800 mb-4">Aperçu rapide</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm text-blue-700 font-medium">Produits actifs</span>
                <span className="text-2xl font-black text-blue-600">{activeProducts}/{products.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700 font-medium">Livraisons complétées</span>
                <span className="text-2xl font-black text-green-600">{completedDeliveries}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-sm text-purple-700 font-medium">Vues totales</span>
                <span className="text-2xl font-black text-purple-600">{totalViews.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <span className="text-sm text-orange-700 font-medium">Taux de conversion</span>
                <span className="text-2xl font-black text-orange-600">
                  {totalViews > 0 ? Math.round((products.length / totalViews) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Products */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
          <h2 className="font-bold text-slate-800 mb-4">Produits récents</h2>
          {products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left text-xs font-semibold text-slate-600 py-2">Produit</th>
                    <th className="text-left text-xs font-semibold text-slate-600 py-2">Prix</th>
                    <th className="text-left text-xs font-semibold text-slate-600 py-2">Stock</th>
                    <th className="text-left text-xs font-semibold text-slate-600 py-2">Vues</th>
                    <th className="text-left text-xs font-semibold text-slate-600 py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 5).map(product => (
                    <tr key={product.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3">
                        <p className="font-medium text-slate-800 text-sm">{product.name}</p>
                      </td>
                      <td className="py-3">
                        <p className="text-sm font-semibold text-slate-800">{product.price?.toLocaleString()} FCFA</p>
                      </td>
                      <td className="py-3">
                        <span className={`text-sm font-semibold px-2 py-1 rounded-full ${
                          product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="py-3">
                        <p className="text-sm text-slate-600">{product.views || 0}</p>
                      </td>
                      <td className="py-3">
                        <p className="text-sm text-slate-500">
                          {new Date(product.created_date).toLocaleDateString('fr-FR')}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <Package className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>Aucun produit publié</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}