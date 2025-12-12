import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { PaymentMethod } from '../lib/database.types';
import { Plus, Edit2, Trash2, X, CreditCard } from 'lucide-react';

export default function PaymentMethodManager() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState({
    name: '',
  });

  useEffect(() => {
    fetchMethods();
  }, []);

  const fetchMethods = async () => {
    const { data, error } = await supabase
      .from('payment_methods')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching payment methods:', error);
    } else {
      setMethods(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const methodData = {
      name: formData.name,
    };

    if (editingMethod) {
      const { error } = await supabase
        .from('payment_methods')
        .update(methodData)
        .eq('id', editingMethod.id);

      if (error) {
        console.error('Error updating payment method:', error);
      }
    } else {
      const { error } = await supabase.from('payment_methods').insert([methodData]);

      if (error) {
        console.error('Error adding payment method:', error);
      }
    }

    setIsModalOpen(false);
    setEditingMethod(null);
    setFormData({ name: '' });
    fetchMethods();
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod(method);
    setFormData({
      name: method.name,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this payment method?')) {
      const { error } = await supabase.from('payment_methods').delete().eq('id', id);

      if (error) {
        console.error('Error deleting payment method:', error);
        alert('Cannot delete this payment method as it is being used by sales records.');
      } else {
        fetchMethods();
      }
    }
  };

  const openAddModal = () => {
    setEditingMethod(null);
    setFormData({ name: '' });
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-emerald-100 rounded-lg">
          <CreditCard className="text-emerald-600" size={24} />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-800">Payment Methods</h2>
          <p className="text-gray-600">Manage payment options</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus size={20} />
          Add Method
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {methods.map((method) => (
          <div
            key={method.id}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CreditCard className="text-emerald-600" size={18} />
              </div>
              <span className="font-semibold text-gray-800">{method.name}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(method)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => handleDelete(method.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {methods.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No payment methods yet. Add your first method to get started.
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                {editingMethod ? 'Edit Payment Method' : 'Add New Payment Method'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Method Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Cash, Transfer Bank, E-wallet"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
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
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  {editingMethod ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
