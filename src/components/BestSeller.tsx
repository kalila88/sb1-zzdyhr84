import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Product, SaleWithProduct } from '../lib/database.types';
import { formatIDR } from '../lib/utils';
import { Trophy, TrendingUp } from 'lucide-react';

interface ProductStats {
  product: Product;
  totalQty: number;
  totalRevenue: number;
  totalProfit: number;
  salesCount: number;
}

export default function BestSeller() {
  const [topProducts, setTopProducts] = useState<ProductStats[]>([]);

  useEffect(() => {
    fetchBestSellers();
  }, []);

  const fetchBestSellers = async () => {
    const { data, error } = await supabase.from('sales').select('*, products(*)');

    if (error) {
      console.error('Error fetching sales:', error);
      return;
    }

    if (data) {
      processProductStats(data);
    }
  };

  const processProductStats = (sales: SaleWithProduct[]) => {
    const productMap = new Map<string, ProductStats>();

    sales.forEach((sale) => {
      if (!productMap.has(sale.product_id)) {
        productMap.set(sale.product_id, {
          product: sale.products,
          totalQty: 0,
          totalRevenue: 0,
          totalProfit: 0,
          salesCount: 0,
        });
      }

      const stats = productMap.get(sale.product_id)!;
      const revenue = sale.quantity * sale.products.retail_price;
      const profit = (sale.products.retail_price - sale.products.cost) * sale.quantity;

      stats.totalQty += sale.quantity;
      stats.totalRevenue += revenue;
      stats.totalProfit += profit;
      stats.salesCount += 1;
    });

    const sortedProducts = Array.from(productMap.values()).sort(
      (a, b) => b.totalQty - a.totalQty
    );

    setTopProducts(sortedProducts);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-yellow-100 rounded-lg">
          <Trophy className="text-yellow-600" size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Best Seller Products</h2>
          <p className="text-gray-600">Top performing products by quantity sold</p>
        </div>
      </div>

      <div className="space-y-4">
        {topProducts.map((stats, index) => (
          <div
            key={stats.product.id}
            className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex-shrink-0">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                  index === 0
                    ? 'bg-yellow-100 text-yellow-700'
                    : index === 1
                    ? 'bg-gray-100 text-gray-700'
                    : index === 2
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-blue-100 text-blue-700'
                }`}
              >
                {index + 1}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-900 text-lg mb-1">{stats.product.name}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>{stats.salesCount} transactions</span>
                <span>•</span>
                <span>{formatIDR(stats.product.retail_price)} / unit</span>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-2 mb-1">
                <TrendingUp size={16} className="text-green-600" />
                <span className="font-bold text-xl text-gray-900">
                  {stats.totalQty.toLocaleString()}
                </span>
                <span className="text-gray-600 text-sm">units</span>
              </div>
              <div className="text-sm space-y-1">
                <div className="text-blue-600 font-semibold">
                  Revenue: {formatIDR(stats.totalRevenue)}
                </div>
                <div className="text-green-600 font-semibold">
                  Profit: {formatIDR(stats.totalProfit)}
                </div>
              </div>
            </div>
          </div>
        ))}
        {topProducts.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No sales data available. Add sales to see best sellers.
          </div>
        )}
      </div>
    </div>
  );
}
