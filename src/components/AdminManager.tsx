import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { AdminUser } from '../lib/database.types';
import { useAuth } from '../contexts/AuthContext';
import { Users, Plus, Edit2, Trash2, X, CheckCircle, XCircle, UserCheck, UserX, Clock } from 'lucide-react';

export default function AdminManager() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'admin' as 'admin' | 'moderator',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { adminUser } = useAuth();

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admins:', error);
    } else {
      setAdmins(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (editingAdmin) {
        const updateData: { name?: string; email?: string } = {
          name: formData.name,
        };

        if (formData.email !== editingAdmin.email) {
          updateData.email = formData.email;
        }

        const { error: updateError } = await supabase
          .from('admin_users')
          .update(updateData)
          .eq('id', editingAdmin.id);

        if (updateError) throw updateError;

        if (formData.password) {
          const { error: passwordError } = await supabase.auth.admin.updateUserById(
            editingAdmin.user_id,
            { password: formData.password }
          );

          if (passwordError) {
            console.error('Error updating password:', passwordError);
          }
        }
      } else {
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              name: formData.name,
            },
          },
        });

        if (signUpError) throw signUpError;

        if (authData.user) {
          const { error: insertError } = await supabase.from('admin_users').insert([
            {
              user_id: authData.user.id,
              email: formData.email,
              name: formData.name,
              role: formData.role,
              status: 'pending',
              created_by: adminUser?.id || null,
            },
          ]);

          if (insertError) throw insertError;
        }
      }

      setIsModalOpen(false);
      setEditingAdmin(null);
      setFormData({ email: '', password: '', name: '', role: 'admin' });
      fetchAdmins();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (admin: AdminUser) => {
    setEditingAdmin(admin);
    setFormData({
      email: admin.email,
      password: '',
      name: admin.name,
      role: (admin.role as 'admin' | 'moderator') || 'admin',
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (admin: AdminUser) => {
    if (admin.id === adminUser?.id) {
      alert('You cannot delete your own account');
      return;
    }

    if (confirm(`Are you sure you want to delete admin: ${admin.name}?`)) {
      try {
        const { error: deleteAdminError } = await supabase
          .from('admin_users')
          .delete()
          .eq('id', admin.id);

        if (deleteAdminError) throw deleteAdminError;

        const { error: deleteAuthError } = await supabase.auth.admin.deleteUser(admin.user_id);

        if (deleteAuthError) {
          console.error('Error deleting auth user:', deleteAuthError);
        }

        fetchAdmins();
      } catch (err) {
        console.error('Error deleting admin:', err);
        alert('Failed to delete admin');
      }
    }
  };

  const toggleStatus = async (admin: AdminUser) => {
    if (admin.id === adminUser?.id) {
      alert('You cannot deactivate your own account');
      return;
    }

    const { error } = await supabase
      .from('admin_users')
      .update({ is_active: !admin.is_active })
      .eq('id', admin.id);

    if (error) {
      console.error('Error updating admin status:', error);
    } else {
      fetchAdmins();
    }
  };

  const openAddModal = () => {
    setEditingAdmin(null);
    setFormData({ email: '', password: '', name: '', role: 'admin' });
    setError('');
    setIsModalOpen(true);
  };

  const handleApprove = async (admin: AdminUser) => {
    try {
      const { error } = await supabase
        .from('admin_users')
        .update({
          status: 'approved',
          approved_by: adminUser?.id,
          approved_at: new Date().toISOString()
        })
        .eq('id', admin.id);

      if (error) throw error;
      fetchAdmins();
    } catch (err) {
      console.error('Error approving admin:', err);
      alert('Failed to approve admin');
    }
  };

  const handleDecline = async (admin: AdminUser) => {
    if (confirm(`Are you sure you want to decline ${admin.name}'s admin request?`)) {
      try {
        const { error } = await supabase
          .from('admin_users')
          .update({
            status: 'declined',
            approved_by: adminUser?.id,
            approved_at: new Date().toISOString()
          })
          .eq('id', admin.id);

        if (error) throw error;
        fetchAdmins();
      } catch (err) {
        console.error('Error declining admin:', err);
        alert('Failed to decline admin');
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Users className="text-blue-600" size={24} />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-800">Admin Management</h2>
          <p className="text-gray-600">Manage admin users and permissions</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Add Admin
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Active</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Created At</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{admin.name}</td>
                <td className="py-3 px-4">{admin.email}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    admin.role === 'moderator'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {admin.role === 'moderator' ? 'Moderator' : 'Admin'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  {admin.status === 'pending' && (
                    <span className="flex items-center gap-1 text-yellow-600 bg-yellow-50 px-2 py-1 rounded text-sm">
                      <Clock size={16} />
                      Pending
                    </span>
                  )}
                  {admin.status === 'approved' && (
                    <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded text-sm">
                      <UserCheck size={16} />
                      Approved
                    </span>
                  )}
                  {admin.status === 'declined' && (
                    <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded text-sm">
                      <UserX size={16} />
                      Declined
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => toggleStatus(admin)}
                    disabled={admin.id === adminUser?.id || admin.status !== 'approved'}
                    className="flex items-center gap-1 disabled:cursor-not-allowed"
                  >
                    {admin.is_active ? (
                      <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded text-sm">
                        <CheckCircle size={16} />
                        Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded text-sm">
                        <XCircle size={16} />
                        Inactive
                      </span>
                    )}
                  </button>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">
                  {new Date(admin.created_at).toLocaleDateString('id-ID')}
                </td>
                <td className="py-3 px-4">
                  <div className="flex justify-center gap-2">
                    {adminUser?.role === 'moderator' && admin.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApprove(admin)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Approve"
                        >
                          <UserCheck size={18} />
                        </button>
                        <button
                          onClick={() => handleDecline(admin)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Decline"
                        >
                          <UserX size={18} />
                        </button>
                      </>
                    )}
                    {admin.status === 'approved' && (
                      <>
                        <button
                          onClick={() => handleEdit(admin)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(admin)}
                          disabled={admin.id === adminUser?.id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {admins.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No admin users found. Add your first admin to get started.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                {editingAdmin ? 'Edit Admin User' : 'Add New Admin'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="Admin Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="admin@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading || !!editingAdmin}
                />
                {editingAdmin && (
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                )}
              </div>

              {!editingAdmin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'moderator' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  >
                    <option value="admin">Admin</option>
                    <option value="moderator">Moderator</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Moderator can approve/decline admin requests
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password {editingAdmin && '(leave blank to keep current)'}
                </label>
                <input
                  type="password"
                  required={!editingAdmin}
                  placeholder={editingAdmin ? 'Enter new password (optional)' : 'Enter password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading}
                  minLength={6}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={loading}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : editingAdmin ? 'Update' : 'Add Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
