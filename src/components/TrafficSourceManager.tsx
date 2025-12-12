import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { TrafficSource } from '../lib/database.types';
import { Plus, Edit2, Trash2, X, Navigation } from 'lucide-react';

export default function TrafficSourceManager() {
  const [sources, setSources] = useState<TrafficSource[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<TrafficSource | null>(null);
  const [formData, setFormData] = useState({
    name: '',
  });

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    const { data, error } = await supabase
      .from('traffic_sources')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching traffic sources:', error);
    } else {
      setSources(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const sourceData = {
      name: formData.name,
    };

    if (editingSource) {
      const { error } = await supabase
        .from('traffic_sources')
        .update(sourceData)
        .eq('id', editingSource.id);

      if (error) {
        console.error('Error updating traffic source:', error);
      }
    } else {
      const { error } = await supabase.from('traffic_sources').insert([sourceData]);

      if (error) {
        console.error('Error adding traffic source:', error);
      }
    }

    setIsModalOpen(false);
    setEditingSource(null);
    setFormData({ name: '' });
    fetchSources();
  };

  const handleEdit = (source: TrafficSource) => {
    setEditingSource(source);
    setFormData({
      name: source.name,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this traffic source?')) {
      const { error } = await supabase.from('traffic_sources').delete().eq('id', id);

      if (error) {
        console.error('Error deleting traffic source:', error);
        alert('Cannot delete this traffic source as it is being used by sales records.');
      } else {
        fetchSources();
      }
    }
  };

  const openAddModal = () => {
    setEditingSource(null);
    setFormData({ name: '' });
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-teal-100 rounded-lg">
          <Navigation className="text-teal-600" size={24} />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-800">Traffic Sources</h2>
          <p className="text-gray-600">Manage sales channels and sources</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors"
        >
          <Plus size={20} />
          Add Source
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((source) => (
          <div
            key={source.id}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-100 rounded-lg">
                <Navigation className="text-teal-600" size={18} />
              </div>
              <span className="font-semibold text-gray-800">{source.name}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(source)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => handleDelete(source.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {sources.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No traffic sources yet. Add your first source to get started.
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                {editingSource ? 'Edit Traffic Source' : 'Add New Traffic Source'}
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
                  Source Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Instagram, Website, WhatsApp"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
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
                  className="flex-1 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                >
                  {editingSource ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
