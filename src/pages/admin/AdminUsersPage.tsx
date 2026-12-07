import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { User } from '../../types';
import { formatDate } from '../../utils/format';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    setLoading(true);
    apiFetch<{ users: User[] }>('/admin/users')
      .then((res) => setUsers(res.users))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateUser = async (id: string, patch: { role?: 'customer' | 'admin'; isActive?: boolean }) => {
    try {
      await apiFetch(`/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      showToast('User updated');
      loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update user', 'error');
    }
  };

  return (
    <AdminLayout title="Manage Users">
      <div className="bg-white rounded-2xl border border-[#E5E9F0] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-[#E5E9F0] text-xs text-slate-500 bg-[#F5F7FA]">
              <th className="py-3 px-4 font-semibold">Name</th>
              <th className="py-3 px-4 font-semibold">Email</th>
              <th className="py-3 px-4 font-semibold">Joined</th>
              <th className="py-3 px-4 font-semibold">Role</th>
              <th className="py-3 px-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E9F0]">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  Loading users...
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-[#F5F7FA]/60">
                    <td className="py-3 px-4 font-semibold text-[#0A1A3A]">
                      {u.name} {isSelf && <span className="text-xs text-[#1E6BFF]">(You)</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="py-3 px-4">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        aria-label={`Role for ${u.name}`}
                        onChange={(e) => updateUser(u.id, { role: e.target.value as 'customer' | 'admin' })}
                        className="h-8 px-2.5 rounded-lg border border-[#E5E9F0] bg-white text-xs font-semibold disabled:opacity-50"
                      >
                        <option value="customer">customer</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                        className={`h-8 px-3 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
