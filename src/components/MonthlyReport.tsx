import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { SaleWithProduct } from '../lib/database.types';
import { formatIDR } from '../lib/utils';
import { Calendar } from 'lucide-react';

interface MonthlyData {
  month: string;
  year: number;
  totalOmzet: number;
  netRevenue: number;
  totalQty: number;
  salesCount: number;
}

export default function MonthlyReport() {
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);

  useEffect(() => {
    fetchMonthlyData();
  }, []);

  const fetchMonthlyData = async () => {
    const { data, error } = await supabase
      .from('sales')
      .select('*, products(*)')
      .order('sale_date', { ascending: false });

    if (error) {
      console.error('Error fetching sales:', error);
      return;
    }

    if (data) {
      processMonthlyData(data);
    }
  };

  const processMonthlyData = (sales: SaleWithProduct[]) => {
    const monthlyMap = new Map<string, MonthlyData>();

    sales.forEach((sale) => {
      const date = new Date(sale.sale_date);
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('id-ID', { month: 'long' });
      const year = date.getFullYear();

      if (!monthlyMap.has(monthYear)) {
        monthlyMap.set(monthYear, {
          month: monthName,
          year: year,
          totalOmzet: 0,
          netRevenue: 0,
          totalQty: 0,
          salesCount: 0,
        });
      }

      const monthData = monthlyMap.get(monthYear)!;
      const saleAmount = sale.quantity * sale.products.retail_price;
      const profit = (sale.products.retail_price - sale.products.cost) * sale.quantity;

      monthData.totalOmzet += saleAmount;
      monthData.netRevenue += profit;
      monthData.totalQty += sale.quantity;
      monthData.salesCount += 1;
    });

    const sortedData = Array.from(monthlyMap.values()).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return new Date(`${a.month} 1, ${a.year}`).getMonth() - new Date(`${b.month} 1, ${b.year}`).getMonth();
    });

    setMonthlyData(sortedData);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Calendar className="text-blue-600" size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Monthly Report</h2>
          <p className="text-gray-600">Sales performance by month</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Month</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">Total Omzet</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">Net Revenue</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">Total Qty</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">Sales Count</th>
            </tr>
          </thead>
          <tbody>
            {monthlyData.map((data, index) => (
              <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4 font-medium text-gray-800">
                  {data.month} {data.year}
                </td>
                <td className="py-3 px-4 text-right font-semibold text-blue-600">
                  {formatIDR(data.totalOmzet)}
                </td>
                <td className="py-3 px-4 text-right font-semibold text-green-600">
                  {formatIDR(data.netRevenue)}
                </td>
                <td className="py-3 px-4 text-right">{data.totalQty.toLocaleString()}</td>
                <td className="py-3 px-4 text-right">{data.salesCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {monthlyData.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No monthly data available. Add sales to see monthly reports.
          </div>
        )}
      </div>
    </div>
  );
}
