import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { OrderStatus } from '../lib/database.types';
import { Plus, Edit2, Trash2, X, CheckCircle } from 'lucide-react';

export default function OrderStatusManager() {
  const [statuses, setStatuses] = useState<OrderStatus[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStatus, setEditingStatus] = useState<OrderStatus | null>(null);
  const [formData, setFormData] = useState({
    name: '',
  });

  useEffect(() => {
    fetchStatuses();
  }, []);

  const fetchStatuses = async () => {
    const { data, error } = await supabase
      .from('order_statuses')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching order statuses:', error);
    } else {
      setStatuses(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const statusData = {
      name: formData.name,
    };

    if (editingStatus) {
      const { error } = await supabase
        .from('order_statuses')
        .update(statusData)
        .eq('id', editingStatus.id);

      if (error) {
        console.error('Error updating order status:', error);
      }
    } else {
      const { error } = await supabase.from('order_statuses').insert([statusData]);

      if (error) {
        console.error('Error adding order status:', error);
      }
    }

    setIsModalOpen(false);
    setEditingStatus(null);
    setFormData({ name: '' });
    fetchStatuses();
  };

  const handleEdit = (status: OrderStatus) => {
    setEditingStatus(status);
    setFormData({
      name: status.name,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this order status?')) {
      const { error } = await supabase.from('order_statuses').delete().eq('id', id);

      if (error) {
        console.error('Error deleting order status:', error);
        alert('Cannot delete this order status as it is being used by sales records.');
      } else {
        fetchStatuses();
      }
    }
  };

  const openAddModal = () => {
    setEditingStatus(null);
    setFormData({ name: '' });
    setIsModalOpen(true);
  };

  const getStatusColor = (name: string) => {
    const colors: { [key: string]: string } = {
      'Perlu Dikirim': 'bg-yellow-100 border-yellow-300',
      'Telah Dikirim': 'bg-blue-100 border-blue-300',
      'Di Terima': 'bg-green-100 border-green-300',
      'Selesai': 'bg-emerald-100 border-emerald-300',
      'Cancel': 'bg-red-100 border-red-300',
      'Retur': 'bg-orange-100 border-orange-300',
    };
    return colors[name] || 'bg-gray-100 border-gray-300';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-violet-100 rounded-lg">
          <CheckCircle className="text-violet-600" size={24} />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-800">Order Statuses</h2>
          <p className="text-gray-600">Manage order fulfillment statuses</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-lg hover:bg-violet-700 transition-colors"
        >
          <Plus size={20} />
          Add Status
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statuses.map((status) => (
          <div
            key={status.id}
            className={`flex items-center justify-between p-4 rounded-lg border-2 hover:shadow-md transition-shadow ${getStatusColor(status.name)}`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <CheckCircle className="text-violet-600" size={18} />
              </div>
              <span className="font-semibold text-gray-800">{status.name}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(status)}
                className="p-2 text-blue-600 hover:bg-white rounded-lg transition-colors"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => handleDelete(status.id)}
                className="p-2 text-red-600 hover:bg-white rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {statuses.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No order statuses yet. Add your first status to get started.
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                {editingStatus ? 'Edit Order Status' : 'Add New Order Status'}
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
                  Status Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Perlu Dikirim, Telah Dikirim, Selesai"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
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
                  className="flex-1 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
                >
                  {editingStatus ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
