import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { ReturnWithSale, SaleWithProduct } from '../lib/database.types';
import { formatIDR, formatShortDate } from '../lib/utils';
import { Plus, Search, X, RotateCcw } from 'lucide-react';

export default function ReturnsManager() {
  const [returns, setReturns] = useState<ReturnWithSale[]>([]);
  const [sales, setSales] = useState<SaleWithProduct[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSale, setSelectedSale] = useState<SaleWithProduct | null>(null);
  const [formData, setFormData] = useState({
    quantity: '',
    reason: '',
    status: 'pending',
    return_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    const { data, error } = await supabase
      .from('returns')
      .select('*, sales(*, products(*), payment_methods(*), shop_names(*), traffic_sources(*))')
      .order('return_date', { ascending: false });

    if (error) {
      console.error('Error fetching returns:', error);
    } else {
      setReturns(data || []);
    }
  };

  const searchSales = async () => {
    if (!searchQuery.trim()) {
      setSales([]);
      return;
    }

    const { data, error } = await supabase
      .from('sales')
      .select('*, products(*), payment_methods(*), shop_names(*), traffic_sources(*)')
      .or(`buyer_name.ilike.%${searchQuery}%,no_resi.ilike.%${searchQuery}%`)
      .order('sale_date', { ascending: false });

    if (error) {
      console.error('Error searching sales:', error);
    } else {
      setSales(data || []);
    }
  };

  const handleSelectSale = (sale: SaleWithProduct) => {
    setSelectedSale(sale);
    setFormData({
      quantity: '1',
      reason: '',
      status: 'pending',
      return_date: new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSale) return;

    const returnData = {
      sale_id: selectedSale.id,
      quantity: parseInt(formData.quantity),
      reason: formData.reason,
      status: formData.status,
      return_date: formData.return_date,
    };

    const { error } = await supabase.from('returns').insert([returnData]);

    if (error) {
      console.error('Error adding return:', error);
    } else {
      setIsModalOpen(false);
      setSelectedSale(null);
      setFormData({
        quantity: '',
        reason: '',
        status: 'pending',
        return_date: new Date().toISOString().split('T')[0],
      });
      setSales([]);
      setSearchQuery('');
      fetchReturns();
    }
  };

  const updateReturnStatus = async (returnId: string, newStatus: string) => {
    const { error } = await supabase
      .from('returns')
      .update({ status: newStatus })
      .eq('id', returnId);

    if (error) {
      console.error('Error updating return status:', error);
    } else {
      fetchReturns();
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return badges[status as keyof typeof badges] || badges.pending;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-red-100 rounded-lg">
            <RotateCcw className="text-red-600" size={24} />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">Returns & Cancellations</h2>
            <p className="text-gray-600">Manage product returns and order cancellations</p>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <input
            type="text"
            placeholder="Search by buyer name or resi number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && searchSales()}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <button
            onClick={searchSales}
            className="flex items-center gap-2 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            <Search size={20} />
            Search
          </button>
        </div>

        {sales.length > 0 && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-3">Search Results - Select Sale to Return:</h3>
            <div className="space-y-2">
              {sales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleSelectSale(sale)}
                >
                  <div>
                    <p className="font-semibold text-gray-900">{sale.products.name}</p>
                    <p className="text-sm text-gray-600">
                      Buyer: {sale.buyer_name || 'N/A'} • Resi: {sale.no_resi || 'N/A'} •
                      Date: {formatShortDate(sale.sale_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      Qty: {sale.quantity} • {formatIDR(sale.quantity * sale.products.retail_price)}
                    </p>
                    <button className="mt-1 px-4 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors">
                      Create Return
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="font-semibold text-gray-800">All Returns</h3>
          {returns.map((returnItem) => (
            <div
              key={returnItem.id}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-gray-900">{returnItem.sales.products.name}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusBadge(returnItem.status)}`}>
                      {returnItem.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    Return Qty: {returnItem.quantity} of {returnItem.sales.quantity} •
                    Amount: {formatIDR(returnItem.quantity * returnItem.sales.products.retail_price)}
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    Buyer: {returnItem.sales.buyer_name || 'N/A'} • Resi: {returnItem.sales.no_resi || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    Reason: {returnItem.reason}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-2">{formatShortDate(returnItem.return_date)}</p>
                  {returnItem.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateReturnStatus(returnItem.id, 'approved')}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateReturnStatus(returnItem.id, 'cancelled')}
                        className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  {returnItem.status === 'approved' && (
                    <button
                      onClick={() => updateReturnStatus(returnItem.id, 'completed')}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {returns.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No returns yet. Search for a sale to create a return.
            </div>
          )}
        </div>
      </div>

      {isModalOpen && selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Create Return</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="font-semibold text-gray-900">{selectedSale.products.name}</p>
              <p className="text-sm text-gray-600">
                Buyer: {selectedSale.buyer_name || 'N/A'} • Resi: {selectedSale.no_resi || 'N/A'}
              </p>
              <p className="text-sm text-gray-600">
                Sold Qty: {selectedSale.quantity} • Total: {formatIDR(selectedSale.quantity * selectedSale.products.retail_price)}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Return Quantity
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={selectedSale.quantity}
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Return Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.return_date}
                  onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Return
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g., Product defect, Wrong item, Customer request..."
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Create Return
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
