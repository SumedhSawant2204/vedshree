"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminMenuBar from "@/components/AdminMenuBar";
import { 
  Plus, 
  User, 
  UserCheck, 
  UserX, 
  Clock,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  X,
  Mail,
  Phone
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      } else {
        setError('Failed to fetch users');
      }
    } catch (err) {
      setError('Error loading users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId: string) => {
    setActionLoading(userId);
    try {
      const response = await fetch(`/api/users/${userId}/approve`, {
        method: 'PATCH',
      });
      
      if (response.ok) {
        setUsers(users.map(user => 
          user.id === userId ? { ...user, status: 'ACTIVE' } : user
        ));
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to approve user'}`);
      }
    } catch (error) {
      console.error('Error approving user:', error);
      alert('Failed to approve user. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (userId: string) => {
    setActionLoading(userId);
    try {
      const response = await fetch(`/api/users/${userId}/reject`, {
        method: 'PATCH',
      });
      
      if (response.ok) {
        // Remove rejected user from the list
        setUsers(users.filter(user => user.id !== userId));
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to reject user'}`);
      }
    } catch (error) {
      console.error('Error rejecting user:', error);
      alert('Failed to reject user. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setUsers(users.filter(user => user.id !== id));
        setDeleteConfirmId(null);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to delete user'}`);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user. Please try again.');
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { 
          status: 'Pending Approval', 
          color: 'orange',
          icon: Clock,
          bgColor: 'bg-orange-500/20',
          textColor: 'text-orange-400',
          borderColor: 'border-orange-500/30'
        };
      case 'ACTIVE':
        return { 
          status: 'Active', 
          color: 'green',
          icon: UserCheck,
          bgColor: 'bg-green-500/20',
          textColor: 'text-green-400',
          borderColor: 'border-green-500/30'
        };
      case 'REJECTED':
        return { 
          status: 'Rejected', 
          color: 'red',
          icon: UserX,
          bgColor: 'bg-red-500/20',
          textColor: 'text-red-400',
          borderColor: 'border-red-500/30'
        };
      default:
        return { 
          status: 'Unknown', 
          color: 'gray',
          icon: User,
          bgColor: 'bg-gray-500/20',
          textColor: 'text-gray-400',
          borderColor: 'border-gray-500/30'
        };
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || user.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const pendingUsers = users.filter(user => user.status === 'PENDING').length;
  const activeUsers = users.filter(user => user.status === 'ACTIVE').length;
  const rejectedUsers = users.filter(user => user.status === 'REJECTED').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <AdminMenuBar userName="Admin" />
        <main className="p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-96">
              <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>Loading users...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <AdminMenuBar userName="Admin" />
        <main className="p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-96">
              <p className="text-xl text-red-400">{error}</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <AdminMenuBar userName="Admin" />
      
      <main className="p-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>User Management</h1>
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>Manage user accounts and approvals</p>
            </div>
            <Link 
              href="/admin/users/add"
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-blue-500/25"
            >
              <Plus className="w-5 h-5" />
              Add New User
            </Link>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Pending Approval */}
            <div className="backdrop-blur-sm rounded-xl p-6 border border-orange-500/50">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                  <Clock className="w-6 h-6 text-orange-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Pending Approval</h3>
              </div>
              <p className="text-3xl font-bold text-orange-400">{pendingUsers}</p>
            </div>

            {/* Active Users */}
            <div className="backdrop-blur-sm rounded-xl p-6 border" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <UserCheck className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Active Users</h3>
              </div>
              <p className="text-3xl font-bold text-green-400">{activeUsers}</p>
            </div>

            {/* Rejected Users */}
            <div className="backdrop-blur-sm rounded-xl p-6 border" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <UserX className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Rejected Users</h3>
              </div>
              <p className="text-3xl font-bold text-red-400">{rejectedUsers}</p>
            </div>

            {/* Total Users */}
            <div className="backdrop-blur-sm rounded-xl p-6 border" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <User className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Total Users</h3>
              </div>
              <p className="text-3xl font-bold text-blue-400">{users.length}</p>
            </div>
          </div>

          {/* Quick Actions for Pending Users */}
          {pendingUsers > 0 && (
            <div className="backdrop-blur-sm rounded-xl border border-orange-500/50 bg-orange-500/5 p-6 mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/20 rounded-lg">
                    <Clock className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-orange-400">Pending User Approvals</h3>
                    <p className="text-orange-300 text-sm">
                      {pendingUsers} user{pendingUsers !== 1 ? 's' : ''} waiting for approval
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setStatusFilter('PENDING')}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  View Pending Users
                </button>
              </div>
            </div>
          )}

          {/* Search and Filter Section */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border rounded-lg focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50"
              style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="ACTIVE">Active</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* Users Table */}
          <div className="backdrop-blur-sm rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            {filteredUsers.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-400 text-lg">No users found. Add your first user to get started!</p>
                <Link 
                  href="/admin/users/add"
                  className="mt-4 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200"
                >
                  <Plus className="w-5 h-5" />
                  Add User
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">USER</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">ROLE</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">STATUS</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">JOINED</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {filteredUsers.map((user) => {
                      const statusInfo = getStatusInfo(user.status);
                      const StatusIcon = statusInfo.icon;
                      
                      return (
                        <tr key={user.id} className={`hover:bg-gray-700/30 transition-colors ${
                          user.status === 'PENDING' ? 'bg-orange-500/5 border-l-4 border-l-orange-500' : ''
                        }`}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                                {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                              </div>
                              <div>
                                <div className="text-white font-semibold flex items-center gap-2">
                                  {user.name}
                                  {user.status === 'PENDING' && (
                                    <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded-full border border-orange-500/30">
                                      Needs Approval
                                    </span>
                                  )}
                                </div>
                                <div className="text-gray-400 text-sm flex items-center gap-1">
                                  <Mail className="w-3 h-3" />
                                  {user.email}
                                </div>
                                {user.phone && (
                                  <div className="text-gray-400 text-sm flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    {user.phone}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${statusInfo.bgColor} ${statusInfo.textColor} border ${statusInfo.borderColor}`}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {statusInfo.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-white">{formatDate(user.createdAt)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {user.status === 'PENDING' && (
                                <>
                                  <button
                                    onClick={() => handleApprove(user.id)}
                                    disabled={actionLoading === user.id}
                                    className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-green-600/25"
                                  >
                                    <UserCheck className="w-4 h-4" />
                                    {actionLoading === user.id ? 'Approving...' : 'Approve'}
                                  </button>
                                  <button
                                    onClick={() => handleReject(user.id)}
                                    disabled={actionLoading === user.id}
                                    className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-red-600/25"
                                  >
                                    <UserX className="w-4 h-4" />
                                    {actionLoading === user.id ? 'Rejecting...' : 'Reject'}
                                  </button>
                                </>
                              )}
                              {user.status === 'ACTIVE' && (
                                <span className="px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded-lg border border-green-500/30">
                                  ✓ Approved
                                </span>
                              )}
                              {user.status === 'REJECTED' && (
                                <span className="px-3 py-1 bg-red-500/20 text-red-400 text-sm rounded-lg border border-red-500/30">
                                  ✗ Rejected
                                </span>
                              )}
                              <div className="relative">
                                <button 
                                  onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                                  className="text-gray-400 hover:text-white transition-colors"
                                >
                                  <MoreVertical className="w-5 h-5" />
                                </button>

                                {openMenuId === user.id && (
                                  <div className="absolute right-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl z-50">
                                    <div className="py-2">
                                      <Link
                                        href={`/admin/users/edit/${user.id}`}
                                        className="w-full px-4 py-3 text-left text-sm text-gray-300 hover:bg-gray-700/50 transition-colors flex items-center gap-3"
                                        onClick={() => setOpenMenuId(null)}
                                      >
                                        <Edit className="w-4 h-4" />
                                        Edit User
                                      </Link>
                                      <button
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setDeleteConfirmId(user.id);
                                        }}
                                        className="w-full px-4 py-3 text-left text-sm hover:bg-gray-700/50 transition-colors flex items-center gap-3 text-red-400"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                        Delete User
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl border border-gray-700/50 p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">Confirm Delete</h3>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete this user? This action cannot be undone and will permanently remove all user data.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
