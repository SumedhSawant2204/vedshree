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
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
        <AdminMenuBar userName="Admin" />
        <main className="p-4 sm:p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-96">
              <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xl text-emerald-300/70">Loading users...</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
        <AdminMenuBar userName="Admin" />
        <main className="p-4 sm:p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-96">
              <div className="bg-red-500/10 border border-red-500/50 rounded-2xl p-8 text-center animate-fade-in-up">
                <p className="text-xl text-red-400 mb-2">Error Loading Data</p>
                <p className="text-red-300/70">{error}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
      <AdminMenuBar userName="Admin" />
      
      <main className="p-4 sm:p-6 md:p-8 animate-fade-in-up">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">User Management</h1>
              <p className="text-emerald-200/70 text-base md:text-lg">Manage user accounts and approvals</p>
            </div>
            <Link 
              href="/admin/users/add"
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New User
            </Link>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
            {/* Pending Approval */}
            <div className="backdrop-blur-sm rounded-2xl p-6 border border-amber-500/30 bg-amber-900/20 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/20 rounded-xl">
                  <Clock className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="font-semibold text-emerald-100">Pending Approval</h3>
              </div>
              <p className="text-3xl font-bold text-amber-400">{pendingUsers}</p>
            </div>

            {/* Active Users */}
            <div className="backdrop-blur-sm rounded-2xl p-6 border border-emerald-500/20 bg-emerald-900/20 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/20 rounded-xl">
                  <UserCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="font-semibold text-emerald-100">Active Users</h3>
              </div>
              <p className="text-3xl font-bold text-emerald-400">{activeUsers}</p>
            </div>

            {/* Rejected Users */}
            <div className="backdrop-blur-sm rounded-2xl p-6 border border-red-500/20 bg-red-900/20 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-red-500/20 rounded-xl">
                  <UserX className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="font-semibold text-emerald-100">Rejected Users</h3>
              </div>
              <p className="text-3xl font-bold text-red-400">{rejectedUsers}</p>
            </div>

            {/* Total Users */}
            <div className="backdrop-blur-sm rounded-2xl p-6 border border-teal-500/20 bg-teal-900/20 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-teal-500/20 rounded-xl">
                  <User className="w-6 h-6 text-teal-400" />
                </div>
                <h3 className="font-semibold text-emerald-100">Total Users</h3>
              </div>
              <p className="text-3xl font-bold text-teal-400">{users.length}</p>
            </div>
          </div>

          {/* Quick Actions for Pending Users */}
          {pendingUsers > 0 && (
            <div className="backdrop-blur-sm rounded-2xl border border-amber-500/40 bg-amber-900/30 p-4 shrink-0 mb-8 animate-fade-in-up" style={{ animationDelay: '0.45s' }}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-500/20 rounded-xl">
                    <Clock className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-amber-400">Pending User Approvals</h3>
                    <p className="text-amber-300 text-sm">
                      {pendingUsers} user{pendingUsers !== 1 ? 's' : ''} waiting for approval
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setStatusFilter('PENDING')}
                  className="px-5 py-2.5 bg-amber-600 text-emerald-950 font-bold rounded-xl hover:bg-amber-500 transition-colors w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  <Clock className="w-5 h-5" />
                  View Pending
                </button>
              </div>
            </div>
          )}

          {/* Search and Filter Section */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-emerald-400/60 w-5 h-5" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-emerald-900/20 border border-emerald-500/20 rounded-xl focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 text-emerald-100 placeholder:text-emerald-500/50 backdrop-blur-sm transition-all"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 bg-emerald-900/20 border border-emerald-500/20 rounded-xl focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 text-emerald-100 backdrop-blur-sm transition-all w-full sm:w-[180px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACTIVE">Active</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* Users Table / Cards */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            {filteredUsers.length === 0 ? (
              <div className="backdrop-blur-sm bg-emerald-900/20 border border-emerald-500/20 rounded-2xl p-12 text-center shadow-lg">
                <p className="text-emerald-300/70 text-lg">No users found. Add your first user to get started!</p>
                <Link 
                  href="/admin/users/add"
                  className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300"
                >
                  <Plus className="w-5 h-5" />
                  Add User
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Cards View */}
                <div className="grid grid-cols-1 gap-4 md:hidden">
                  {filteredUsers.map((user, idx) => {
                    const statusInfo = getStatusInfo(user.status);
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <div 
                        key={user.id} 
                        className={`bg-emerald-900/20 backdrop-blur-md rounded-2xl border p-5 flex flex-col gap-4 animate-fade-in-up transition-all hover:bg-emerald-800/30 hover:border-emerald-500/40 ${user.status === 'PENDING' ? 'border-amber-500/50 border-l-4' : 'border-emerald-500/20'}`}
                        style={{ animationDelay: `${idx * 0.05}s` }}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center text-emerald-950 font-bold shadow-lg">
                              {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                            </div>
                            <div>
                              <div className="text-emerald-100 font-bold text-lg">{user.name}</div>
                              <div className="text-emerald-300/70 text-sm flex items-center gap-1">
                                <Mail className="w-3 h-3" /> {user.email}
                              </div>
                            </div>
                          </div>
                          <div className="relative">
                            <button 
                              onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                              className="text-emerald-400 hover:text-emerald-200 p-2 rounded-full hover:bg-emerald-500/10 transition-colors"
                            >
                              <MoreVertical className="w-5 h-5" />
                            </button>
                            {openMenuId === user.id && (
                              <div className="absolute right-0 mt-2 w-48 bg-emerald-950/95 backdrop-blur-xl border border-emerald-500/30 rounded-xl shadow-2xl z-50">
                                <div className="py-2">
                                  <Link
                                    href={`/admin/users/edit/${user.id}`}
                                    className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-800/50 transition-colors flex items-center gap-3"
                                  >
                                    <Edit className="w-4 h-4" /> Edit User
                                  </Link>
                                  <button
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setDeleteConfirmId(user.id);
                                    }}
                                    className="w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-3"
                                  >
                                    <Trash2 className="w-4 h-4" /> Delete User
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm mt-2 p-3 bg-emerald-950/40 rounded-xl">
                          <div>
                            <span className="text-emerald-400/70 text-xs block mb-1">ROLE</span>
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              {user.role}
                            </span>
                          </div>
                          <div>
                            <span className="text-emerald-400/70 text-xs block mb-1">STATUS</span>
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusInfo.bgColor} ${statusInfo.textColor} border ${statusInfo.borderColor}`}>
                              <StatusIcon className="w-3 h-3 mr-1" /> {statusInfo.status}
                            </span>
                          </div>
                        </div>

                        {user.status === 'PENDING' && (
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            <button
                              onClick={() => handleApprove(user.id)}
                              disabled={actionLoading === user.id}
                              className="px-3 py-2 bg-emerald-600 text-emerald-50 text-sm font-bold rounded-xl hover:bg-emerald-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                              <UserCheck className="w-4 h-4" />
                              {actionLoading === user.id ? '...' : 'Approve'}
                            </button>
                            <button
                              onClick={() => handleReject(user.id)}
                              disabled={actionLoading === user.id}
                              className="px-3 py-2 bg-red-600/80 text-emerald-50 text-sm font-bold rounded-xl hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                              <UserX className="w-4 h-4" />
                              {actionLoading === user.id ? '...' : 'Reject'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block backdrop-blur-md bg-emerald-900/20 border border-emerald-500/20 rounded-2xl overflow-visible shadow-xl">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-emerald-950/50 border-b border-emerald-500/20">
                      <tr>
                        <th className="px-6 py-4 text-sm font-semibold text-emerald-400 tracking-wider">USER</th>
                        <th className="px-6 py-4 text-sm font-semibold text-emerald-400 tracking-wider">ROLE</th>
                        <th className="px-6 py-4 text-sm font-semibold text-emerald-400 tracking-wider">STATUS</th>
                        <th className="px-6 py-4 text-sm font-semibold text-emerald-400 tracking-wider">JOINED</th>
                        <th className="px-6 py-4 text-sm font-semibold text-emerald-400 tracking-wider text-right">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-500/10">
                      {filteredUsers.map((user) => {
                        const statusInfo = getStatusInfo(user.status);
                        const StatusIcon = statusInfo.icon;
                        
                        return (
                          <tr key={user.id} className={`hover:bg-emerald-800/30 transition-colors ${user.status === 'PENDING' ? 'bg-amber-500/5' : ''}`}>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center text-emerald-950 font-bold shadow-lg">
                                  {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                </div>
                                <div>
                                  <div className="text-emerald-100 font-bold flex items-center gap-2">
                                    {user.name}
                                    {user.status === 'PENDING' && (
                                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded-full border border-amber-500/30">
                                        Needs Approval
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-emerald-300/70 text-sm flex items-center gap-1 mt-0.5">
                                    <Mail className="w-3 h-3" /> {user.email}
                                  </div>
                                  {user.phone && (
                                    <div className="text-emerald-300/70 text-sm flex items-center gap-1 mt-0.5">
                                      <Phone className="w-3 h-3" /> {user.phone}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                {user.role}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.bgColor} ${statusInfo.textColor} border ${statusInfo.borderColor}`}>
                                <StatusIcon className="w-3 h-3 mr-1" /> {statusInfo.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-emerald-100 text-sm">{formatDate(user.createdAt)}</div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {user.status === 'PENDING' && (
                                  <>
                                    <button
                                      onClick={() => handleApprove(user.id)}
                                      disabled={actionLoading === user.id}
                                      className="px-3 py-1.5 bg-emerald-600 text-emerald-50 text-xs font-bold rounded-lg hover:bg-emerald-500 transition-colors disabled:opacity-50 flex items-center gap-1"
                                    >
                                      <UserCheck className="w-3 h-3" /> {actionLoading === user.id ? '...' : 'Approve'}
                                    </button>
                                    <button
                                      onClick={() => handleReject(user.id)}
                                      disabled={actionLoading === user.id}
                                      className="px-3 py-1.5 bg-red-600/80 text-emerald-50 text-xs font-bold rounded-lg hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center gap-1"
                                    >
                                      <UserX className="w-3 h-3" /> {actionLoading === user.id ? '...' : 'Reject'}
                                    </button>
                                  </>
                                )}
                                <div className="relative">
                                  <button 
                                    onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                                    className="text-emerald-400 hover:text-emerald-200 p-2 rounded-full hover:bg-emerald-500/10 transition-colors"
                                  >
                                    <MoreVertical className="w-5 h-5" />
                                  </button>
                                  {openMenuId === user.id && (
                                    <div className="absolute right-0 mt-2 w-48 bg-emerald-950/95 backdrop-blur-xl border border-emerald-500/30 rounded-xl shadow-2xl z-50">
                                      <div className="py-2">
                                        <Link
                                          href={`/admin/users/edit/${user.id}`}
                                          className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-800/50 transition-colors flex items-center gap-3"
                                        >
                                          <Edit className="w-4 h-4" /> Edit User
                                        </Link>
                                        <button
                                          onClick={() => {
                                            setOpenMenuId(null);
                                            setDeleteConfirmId(user.id);
                                          }}
                                          className="w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-3"
                                        >
                                          <Trash2 className="w-4 h-4" /> Delete User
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
              </>
            )}
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-emerald-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-emerald-900 border border-emerald-500/30 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-red-400">Confirm Delete</h3>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="text-emerald-300 hover:text-white p-2 rounded-lg hover:bg-emerald-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-emerald-100/80 mb-8 leading-relaxed">
              Are you sure you want to delete this user? This action cannot be undone and will permanently remove all user data.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 px-4 py-3 bg-emerald-800 text-emerald-100 font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 px-4 py-3 bg-red-600/90 text-white font-semibold rounded-xl hover:bg-red-500 transition-colors flex items-center justify-center gap-2"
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
