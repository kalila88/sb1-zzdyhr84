import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { ShopName } from '../lib/database.types';
import { Plus, Edit2, Trash2, X, Store } from 'lucide-react';

export default function ShopNameManager() {
  const [shops, setShops] = useState<ShopName[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShop, setEditingShop] = useState<ShopName | null>(null);
  const [formData, setFormData] = useState({
    name: '',
  });

  useEffect(() => {
    fetchShops();
  }, []);

  const fetchShops = async () => {
    const { data, error } = await supabase
      .from('shop_names')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching shop names:', error);
    } else {
      setShops(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const shopData = {
      name: formData.name,
    };

    if (editingShop) {
      const { error } = await supabase
        .from('shop_names')
        .update(shopData)
        .eq('id', editingShop.id);

      if (error) {
        console.error('Error updating shop name:', error);
      }
    } else {
      const { error } = await supabase.from('shop_names').insert([shopData]);

      if (error) {
        console.error('Error adding shop name:', error);
      }
    }

    setIsModalOpen(false);
    setEditingShop(null);
    setFormData({ name: '' });
    fetchShops();
  };

  const handleEdit = (shop: ShopName) => {
    setEditingShop(shop);
    setFormData({
      name: shop.name,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this shop name?')) {
      const { error } = await supabase.from('shop_names').delete().eq('id', id);

      if (error) {
        console.error('Error deleting shop name:', error);
        alert('Cannot delete this shop name as it is being used by sales records.');
      } else {
        fetchShops();
      }
    }
  };

  const openAddModal = () => {
    setEditingShop(null);
    setFormData({ name: '' });
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-cyan-100 rounded-lg">
          <Store className="text-cyan-600" size={24} />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-800">Shop Names</h2>
          <p className="text-gray-600">Manage store locations</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-cyan-600 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 transition-colors"
        >
          <Plus size={20} />
          Add Shop
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shops.map((shop) => (
          <div
            key={shop.id}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-100 rounded-lg">
                <Store className="text-cyan-600" size={18} />
              </div>
              <span className="font-semibold text-gray-800">{shop.name}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(shop)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => handleDelete(shop.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {shops.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No shop names yet. Add your first shop to get started.
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                {editingShop ? 'Edit Shop Name' : 'Add New Shop Name'}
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
                  Shop Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Toko Utama, Cabang 1, Online Store"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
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
                  className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
                >
                  {editingShop ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
