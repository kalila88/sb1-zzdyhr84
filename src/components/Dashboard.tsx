import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { SaleWithProduct, Expense } from '../lib/database.types';
import { formatIDR, formatCompactIDR } from '../lib/utils';
import { TrendingUp, DollarSign, Package, TrendingDown } from 'lucide-react';

interface DashboardStats {
  totalOmzet: number;
  netRevenue: number;
  totalExpenses: number;
  netProfit: number;
  totalQty: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOmzet: 0,
    netRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    totalQty: 0,
  });
  const [sales, setSales] = useState<SaleWithProduct[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [salesResult, expensesResult] = await Promise.all([
      supabase.from('sales').select('*, products(*), traffic_sources(*), payment_methods(*), shop_names(*), order_statuses(*)'),
      supabase.from('expenses').select('*')
    ]);

    if (salesResult.error) {
      console.error('Error fetching sales:', salesResult.error);
    } else {
      setSales(salesResult.data || []);
    }

    if (expensesResult.error) {
      console.error('Error fetching expenses:', expensesResult.error);
    } else {
      setExpenses(expensesResult.data || []);
    }

    if (salesResult.data && expensesResult.data) {
      calculateStats(salesResult.data, expensesResult.data);
    }
  };

  const calculateStats = (salesData: SaleWithProduct[], expensesData: Expense[]) => {
    let totalOmzet = 0;
    let netRevenue = 0;
    let totalQty = 0;

    salesData.forEach((sale) => {
      const saleAmount = sale.quantity * sale.products.retail_price;
      const profit = (sale.products.retail_price - sale.products.cost) * sale.quantity;

      totalOmzet += saleAmount;
      netRevenue += profit;
      totalQty += sale.quantity;
    });

    const totalExpenses = expensesData.reduce((sum, expense) => sum + expense.amount, 0);
    const netProfit = netRevenue - totalExpenses;

    setStats({ totalOmzet, netRevenue, totalExpenses, netProfit, totalQty });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales Dashboard</h1>
        <p className="text-gray-600">Track your sales performance and metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <DollarSign size={24} />
            </div>
          </div>
          <p className="text-blue-100 text-sm font-medium mb-1">Total Omzet</p>
          <p className="text-2xl font-bold">{formatCompactIDR(stats.totalOmzet)}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <TrendingUp size={24} />
            </div>
          </div>
          <p className="text-green-100 text-sm font-medium mb-1">Net Sales Revenue</p>
          <p className="text-2xl font-bold">{formatCompactIDR(stats.netRevenue)}</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <TrendingDown size={24} />
            </div>
          </div>
          <p className="text-red-100 text-sm font-medium mb-1">Total Expenses</p>
          <p className="text-2xl font-bold">{formatCompactIDR(stats.totalExpenses)}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <TrendingUp size={24} />
            </div>
          </div>
          <p className="text-emerald-100 text-sm font-medium mb-1">Net Profit</p>
          <p className="text-2xl font-bold">{formatCompactIDR(stats.netProfit)}</p>
          <p className="text-xs text-emerald-100 mt-1">Revenue - Expenses</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <Package size={24} />
            </div>
          </div>
          <p className="text-orange-100 text-sm font-medium mb-1">Total Quantity Sold</p>
          <p className="text-2xl font-bold">{stats.totalQty.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Sales</h2>
        <div className="space-y-3">
          {sales.slice(0, 5).map((sale) => (
            <div
              key={sale.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div>
                <p className="font-semibold text-gray-800">{sale.products.name}</p>
                <p className="text-sm text-gray-600">
                  {sale.quantity} x {formatIDR(sale.products.retail_price)} • {sale.traffic_sources?.name || '-'}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">
                  {formatIDR(sale.quantity * sale.products.retail_price)}
                </p>
                <p className="text-sm text-gray-600">
                  {new Date(sale.sale_date).toLocaleDateString('id-ID')}
                </p>
              </div>
            </div>
          ))}
          {sales.length === 0 && (
            <p className="text-center py-8 text-gray-500">
              No sales data available. Start adding sales to see your dashboard.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
