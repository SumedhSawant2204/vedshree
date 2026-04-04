"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminMenuBar from "@/components/AdminMenuBar";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  User,
  Calendar,
  Users
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
  employee: {
    id: string;
    employeeCode: string;
    designation: string;
    specialization: string | null;
    isDoctor: boolean;
    joiningDate: Date | null;
    phone: string | null;
    email: string | null;
    salaryBase: number;
    createdAt: Date;
    updatedAt: Date;
  } | null;
}

export default function EmployeesPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState<'employee' | 'customer'>('employee');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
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

  const filteredUsers = users.filter(user => {
    // Tab filtering
    if (selectedTab === 'customer') {
      if (user.role !== 'PATIENT') return false;
    } else {
      // Employee tab shows everyone EXCEPT patients
      if (user.role === 'PATIENT') return false;
    }

    const searchLower = searchTerm.toLowerCase();
    const name = user.name || '';
    const email = user.email || '';
    const designation = user.employee?.designation || '';
    const role = user.role || '';

    return name.toLowerCase().includes(searchLower) ||
      email.toLowerCase().includes(searchLower) ||
      designation.toLowerCase().includes(searchLower) ||
      role.toLowerCase().includes(searchLower);
  });

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Not specified';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
        <AdminMenuBar userName="Admin" />
        <main className="p-4 sm:p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-64">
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
      <AdminMenuBar userName="Admin" />

      <main className="p-4 sm:p-6 md:p-8 animate-fade-in-up">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Employees</h1>
            <button
              onClick={() => router.push('/admin/users/add')}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add User
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <button
              onClick={() => setSelectedTab('employee')}
              className={`px-6 py-3 rounded-xl font-bold transition-all duration-300 ${selectedTab === 'employee'
                  ? 'bg-emerald-500 border border-emerald-400 text-emerald-950 shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5'
                  : 'bg-emerald-900/30 text-emerald-300/70 border border-emerald-500/20 hover:bg-emerald-800/40 hover:text-emerald-100 hover:border-emerald-500/40'
                }`}
            >
              Employee
            </button>
            <button
              onClick={() => setSelectedTab('customer')}
              className={`px-6 py-3 rounded-xl font-bold transition-all duration-300 ${selectedTab === 'customer'
                  ? 'bg-emerald-500 border border-emerald-400 text-emerald-950 shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5'
                  : 'bg-emerald-900/30 text-emerald-300/70 border border-emerald-500/20 hover:bg-emerald-800/40 hover:text-emerald-100 hover:border-emerald-500/40'
                }`}
            >
              Customer
            </button>
          </div>

          {/* Search & Filter */}
          <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 mb-8 shadow-xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-lg font-bold mb-4 text-emerald-100">Search & Filter</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-400/60" />
                <input
                  type="text"
                  placeholder="Search by name, email, or job title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                />
              </div>
              <button className="px-6 py-3 bg-emerald-900/40 border border-emerald-500/30 rounded-xl hover:bg-emerald-800/40 hover:border-emerald-500/50 transition-all flex items-center justify-center gap-2 text-emerald-100">
                <Filter className="w-5 h-5" />
                Filter
              </button>
            </div>
          </div>

          {/* User Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            {filteredUsers.map((user, idx) => (
              <div
                key={user.id}
                className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 flex flex-col hover:shadow-lg hover:border-emerald-500/40 hover:bg-emerald-800/30 transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${0.3 + idx * 0.05}s` }}
              >
                {/* User Header */}
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-12 h-12 shrink-0 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center text-emerald-950 font-bold text-lg shadow-lg">
                    {getInitials(user.name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-emerald-100 truncate">
                      {user.name}
                    </h3>
                    <p className="text-sm font-semibold text-emerald-400/80 truncate">
                      {user.employee?.designation || user.role}
                    </p>
                  </div>
                </div>

                {/* User Details */}
                <div className="space-y-3 mb-5 flex-1 p-3 bg-emerald-950/40 rounded-xl border border-emerald-500/10">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-emerald-400/60 shrink-0" />
                    <span className="text-emerald-200/80 truncate" title={user.email}>{user.email}</span>
                  </div>

                  {(user.phone || user.employee?.phone) && (
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="w-4 h-4 text-emerald-400/60 shrink-0" />
                      <span className="text-emerald-200/80 shrink-0">
                        {user.phone || user.employee?.phone}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-sm">
                    <User className="w-4 h-4 text-emerald-400/60 shrink-0" />
                    <span className="text-emerald-200/80 truncate">
                      {user.employee?.isDoctor ? 'Doctor' : (user.employee?.designation || user.role)}
                    </span>
                  </div>

                  {user.employee?.joiningDate && (
                    <div className="flex items-center gap-3 text-sm">
                      <Calendar className="w-4 h-4 text-emerald-400/60 shrink-0" />
                      <span className="text-emerald-200/80 truncate">
                        Hired: {formatDate(user.employee.joiningDate)}
                      </span>
                    </div>
                  )}

                  {user.employee?.employeeCode && (
                    <div className="flex items-center gap-3 text-sm">
                      <User className="w-4 h-4 text-emerald-400/60 shrink-0" />
                      <span className="text-emerald-200/80 truncate">
                        ID: {user.employee.employeeCode}
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer / Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-emerald-500/20">
                  <span className="inline-flex px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full border border-emerald-500/30">
                    Active
                  </span>
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => router.push(`/admin/users/${user.id}`)}
                      className="p-2 text-emerald-400/80 hover:text-emerald-100 hover:bg-emerald-500/20 rounded-lg transition-colors"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => router.push(`/admin/users/edit/${user.id}`)}
                      className="p-2 text-blue-400/80 hover:text-blue-200 hover:bg-blue-500/20 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(user.id)}
                      className="p-2 text-red-400/80 hover:text-red-200 hover:bg-red-500/20 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredUsers.length === 0 && !loading && (
            <div className="text-center py-16 backdrop-blur-sm bg-emerald-900/20 border border-emerald-500/20 rounded-2xl shadow-lg mt-8">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
                <Users className="w-10 h-10 text-emerald-400/80" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-emerald-100">
                No users found
              </h3>
              <p className="text-emerald-300/70 mb-8 max-w-sm mx-auto">
                {searchTerm ? 'Try adjusting your search criteria or clear your filters.' : 'Get started by adding your first user to the system.'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => router.push('/admin/users/add')}
                  className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 mx-auto"
                >
                  <Plus className="w-5 h-5" />
                  Add User
                </button>
              )}
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteConfirmId && (
            <div className="fixed inset-0 bg-emerald-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-emerald-900 border border-emerald-500/30 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-fade-in-up">
                <h3 className="text-xl font-bold text-red-400 mb-4">
                  Delete User
                </h3>
                <p className="text-emerald-100/80 mb-8 leading-relaxed">
                  Are you sure you want to delete this user? This action cannot be undone and will permanently remove all associated data.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setDeleteConfirmId(null)}
                    className="flex-1 px-4 py-3 bg-emerald-800 text-emerald-100 font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(deleteConfirmId)}
                    className="flex-1 px-4 py-3 bg-red-600/90 text-white font-semibold rounded-xl hover:bg-red-500 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
