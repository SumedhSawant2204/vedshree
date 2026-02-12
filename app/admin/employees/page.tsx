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
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <AdminMenuBar userName="Admin" />
        <main className="p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-64">
              <div className="text-lg">Loading users...</div>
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
            <h1 className="text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>Users</h1>
            <button
              onClick={() => router.push('/admin/users/add')}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-purple-500/25"
            >
              <Plus className="w-5 h-5" />
              Add User
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-8">
            <button
              onClick={() => setSelectedTab('employee')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${selectedTab === 'employee'
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
            >
              Employee
            </button>
            <button
              onClick={() => setSelectedTab('customer')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${selectedTab === 'customer'
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
            >
              Customer
            </button>
          </div>

          {/* Search & Filter */}
          <div className="backdrop-blur-sm rounded-xl border p-6 mb-8" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Search & Filter</h2>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or job title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                  style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <button className="px-6 py-3 border rounded-lg hover:bg-gray-700/50 transition-colors flex items-center gap-2" style={{ borderColor: 'var(--border-color)' }}>
                <Filter className="w-5 h-5" />
                Filter
              </button>
            </div>
          </div>

          {/* User Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="backdrop-blur-sm rounded-xl border p-6 hover:shadow-lg transition-all duration-200"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}
              >
                {/* User Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {getInitials(user.name)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {user.name}
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {user.employee?.designation || user.role}
                    </p>
                  </div>
                </div>

                {/* User Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span style={{ color: 'var(--text-secondary)' }}>{user.email}</span>
                  </div>

                  {(user.phone || user.employee?.phone) && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {user.phone || user.employee?.phone}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {user.employee?.isDoctor ? 'Doctor' : (user.employee?.designation || user.role)}
                    </span>
                  </div>

                  {user.employee?.joiningDate && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Hired: {formatDate(user.employee.joiningDate)}
                      </span>
                    </div>
                  )}

                  {user.employee?.employeeCode && (
                    <div className="flex items-center gap-2 text-sm">
                      <User className="w-4 h-4 text-gray-400" />
                      <span style={{ color: 'var(--text-secondary)' }}>
                        ID: {user.employee.employeeCode}
                      </span>
                    </div>
                  )}
                </div>

                {/* Status */}
                <div className="mb-4">
                  <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded-full">
                    Active
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => router.push(`/admin/users/${user.id}`)}
                    className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="View"
                  >
                    <Eye className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                  <button
                    onClick={() => router.push(`/admin/users/edit/${user.id}`)}
                    className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(user.id)}
                    className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredUsers.length === 0 && !loading && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                No users found
              </h3>
              <p className="text-gray-400 mb-6">
                {searchTerm ? 'Try adjusting your search criteria' : 'Get started by adding your first user'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => router.push('/admin/users/add')}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 flex items-center gap-2 mx-auto"
                >
                  <Plus className="w-5 h-5" />
                  Add User
                </button>
              )}
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteConfirmId && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="backdrop-blur-sm rounded-xl border p-6 max-w-md mx-4" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                  Delete User
                </h3>
                <p className="text-gray-400 mb-6">
                  Are you sure you want to delete this user? This action cannot be undone.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setDeleteConfirmId(null)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-700/50 transition-colors"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(deleteConfirmId)}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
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
