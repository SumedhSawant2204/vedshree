"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminMenuBar from "@/components/AdminMenuBar";
import { 
  Plus, 
  Package, 
  DollarSign, 
  AlertTriangle, 
  Calendar, 
  BarChart3,
  Search,
  Filter,
  ChevronDown,
  MoreVertical,
  Gem,
  Edit,
  Trash2,
  X
} from 'lucide-react';

interface Medicine {
  id: string;
  name: string;
  codeName: string | null;
  dosageForm: string | null;
  dosageUnit: string | null;
  dosageStrength: string | null;
  rate: number;
  purchaseRate: number | null;
  type: string | null;
  quantity: number;
  reorderLevel: number | null;
  expiryDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export default function MedicinesInventory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory] = useState('All');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [showExpiringSoon, setShowExpiringSoon] = useState(false);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showLowStockAlert, setShowLowStockAlert] = useState(false);
  const [lowStockItems, setLowStockItems] = useState<Medicine[]>([]);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const response = await fetch('/api/medicines');
      if (response.ok) {
        const data = await response.json();
        const medicinesData = data.medicines || [];
        setMedicines(medicinesData);
        
        // Check for low stock items
        const lowStockMedicines = medicinesData.filter((med: Medicine) => {
          return med.reorderLevel && med.quantity <= med.reorderLevel;
        });
        
        if (lowStockMedicines.length > 0) {
          setLowStockItems(lowStockMedicines);
          setShowLowStockAlert(true);
        }
      } else {
        setError('Failed to fetch medicines');
      }
    } catch (err) {
      setError('Error loading medicines');
      console.error('Error fetching medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/medicines/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // Remove the medicine from the list
        setMedicines(medicines.filter(med => med.id !== id));
        setDeleteConfirmId(null);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to delete medicine'}`);
      }
    } catch (error) {
      console.error('Error deleting medicine:', error);
      alert('Failed to delete medicine. Please try again.');
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value);
  };

  const getStatusInfo = (medicine: Medicine) => {
    const isLowStock = medicine.reorderLevel && medicine.quantity <= medicine.reorderLevel;
    return {
      status: isLowStock ? "Low Stock" : "Good Stock",
      statusColor: isLowStock ? "red" : "green"
    };
  };

  const totalItems = medicines.length;
  const totalValue = medicines.reduce((sum, med) => {
    const value = med.rate * med.quantity;
    return sum + value;
  }, 0);
  const lowStockItemsCount = medicines.filter(med => {
    return med.reorderLevel && med.quantity <= med.reorderLevel;
  }).length;
  const expiringSoon = medicines.filter(med => {
    if (!med.expiryDate) return false;
    const expiryDate = new Date(med.expiryDate);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  }).length;

  const filteredMedicines = medicines.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (med.type && med.type.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'All' || (med.type && med.type.toLowerCase() === filterCategory.toLowerCase());
    const matchesLowStock = !showLowStockOnly || (med.reorderLevel && med.quantity <= med.reorderLevel);
    const matchesExpiringSoon = !showExpiringSoon || (med.expiryDate && isExpiringSoon(med.expiryDate));
    
    return matchesSearch && matchesCategory && matchesLowStock && matchesExpiringSoon;
  });

  const isExpiringSoon = (expiryDate: Date) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <AdminMenuBar userName="Admin" />
        <main className="p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-96">
              <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>Loading medicines...</p>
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
              <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Medicines Inventory</h1>
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>Manage and track your medicine inventory</p>
            </div>
            <Link 
              href="/admin/medicines/add"
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-purple-500/25"
            >
              <Plus className="w-5 h-5" />
              Add New Item
            </Link>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            {/* Total Items */}
            <div className="backdrop-blur-sm rounded-xl p-6 border" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Package className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Total Items</h3>
              </div>
              <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{totalItems}</p>
            </div>

            {/* Total Value */}
            <div className="backdrop-blur-sm rounded-xl p-6 border" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <DollarSign className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Total Value</h3>
              </div>
              <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{formatCurrency(totalValue)}</p>
            </div>

            {/* Low Stock Items */}
            <div className="backdrop-blur-sm rounded-xl p-6 border border-red-500/50">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Low Stock Items</h3>
              </div>
              <p className="text-3xl font-bold text-red-400">{lowStockItemsCount}</p>
            </div>

            {/* Expiring Soon */}
            <button 
              onClick={() => setShowExpiringSoon(!showExpiringSoon)}
              className={`backdrop-blur-sm rounded-xl p-6 border transition-all duration-200 hover:scale-105 ${
                showExpiringSoon 
                  ? 'border-orange-500/50 bg-orange-500/10' 
                  : 'border'
              }`}
              style={!showExpiringSoon ? { background: 'var(--card-bg)', borderColor: 'var(--border-color)' } : {}}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                  <Calendar className="w-6 h-6 text-orange-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Expiring Soon</h3>
              </div>
              <p className="text-3xl font-bold text-orange-400">{expiringSoon}</p>
              {showExpiringSoon && (
                <p className="text-sm text-orange-300 mt-2">Click to filter expiring items</p>
              )}
            </button>

            {/* Reports */}
            <div className="backdrop-blur-sm rounded-xl p-6 border" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>Reports</h3>
              </div>
              <p className="text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Analytics</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Generate inventory reports</p>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search items or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              />
            </div>
            <div className="relative">
              <button className="px-4 py-3 border rounded-lg transition-colors flex items-center gap-2" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
                {filterCategory}
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => setShowLowStockOnly(!showLowStockOnly)}
              className={`px-4 py-3 border rounded-lg transition-colors flex items-center gap-2 ${
                showLowStockOnly 
                  ? 'bg-red-500/20 border-red-500/50 text-red-400' 
                  : 'border'
              }`}
              style={!showLowStockOnly ? { background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' } : {}}
            >
              <Filter className="w-4 h-4" />
              Low Stock Only
            </button>
            <button
              onClick={() => setShowExpiringSoon(!showExpiringSoon)}
              className={`px-4 py-3 border rounded-lg transition-colors flex items-center gap-2 ${
                showExpiringSoon 
                  ? 'bg-orange-500/20 border-orange-500/50 text-orange-400' 
                  : 'border'
              }`}
              style={!showExpiringSoon ? { background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' } : {}}
            >
              <Calendar className="w-4 h-4" />
              Expiring Soon
            </button>
          </div>

          {/* Inventory Table */}
          <div className="backdrop-blur-sm rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            {filteredMedicines.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-400 text-lg">No medicines found. Add your first medicine to get started!</p>
                <Link 
                  href="/admin/medicines/add"
                  className="mt-4 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200"
                >
                  <Plus className="w-5 h-5" />
                  Add Medicine
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">ITEM</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">STOCK</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">PRICING</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">DATES</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">STATUS</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {filteredMedicines.map((medicine) => {
                      const statusInfo = getStatusInfo(medicine);
                      const unit = medicine.dosageUnit || 'unit';
                      const stockDisplay = `${medicine.quantity} ${unit}`;
                      const minStockDisplay = medicine.reorderLevel ? `Min: ${medicine.reorderLevel} ${unit}` : '';
                      const maxStockDisplay = medicine.quantity * 4; // Assuming 4x current as max
                      const totalValue = medicine.rate * medicine.quantity;
                      
                      return (
                        <tr key={medicine.id} className="hover:bg-gray-700/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <Gem className="w-4 h-4 text-emerald-400" />
                              <div>
                                <div className="text-white font-semibold">{medicine.name}</div>
                                <div className="text-gray-400 text-sm">{medicine.type || 'Uncategorized'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-white">{stockDisplay}</div>
                            {medicine.reorderLevel && (
                              <div className="text-gray-400 text-sm">
                                {minStockDisplay} • Max: {maxStockDisplay.toFixed(1)} {unit}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-white">{formatCurrency(medicine.rate)}/{unit}</div>
                            <div className="text-blue-400 text-sm">Total: {formatCurrency(totalValue)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-white">
                              {medicine.expiryDate 
                                ? `Exp: ${formatDate(medicine.expiryDate)}` 
                                : 'No expiry date'}
                            </div>
                            <div className="text-gray-400 text-sm">Added: {formatDate(medicine.createdAt)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                              statusInfo.statusColor === 'green' 
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                                : 'bg-red-500/20 text-red-400 border border-red-500/30'
                            }`}>
                              {statusInfo.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="relative">
                              <button 
                                onClick={() => setOpenMenuId(openMenuId === medicine.id ? null : medicine.id)}
                                className="text-gray-400 hover:text-white transition-colors"
                              >
                                <MoreVertical className="w-5 h-5" />
                              </button>

                              {openMenuId === medicine.id && (
                                <div className="absolute right-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl z-50">
                                  <div className="py-2">
                                    <Link
                                      href={`/admin/medicines/edit/${medicine.id}`}
                                      className="w-full px-4 py-3 text-left text-sm text-gray-300 hover:bg-gray-700/50 transition-colors flex items-center gap-3"
                                      onClick={() => setOpenMenuId(null)}
                                    >
                                      <Edit className="w-4 h-4" />
                                      Update
                                    </Link>
                                    <button
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        setDeleteConfirmId(medicine.id);
                                      }}
                                      className="w-full px-4 py-3 text-left text-sm hover:bg-gray-700/50 transition-colors flex items-center gap-3 text-red-400"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              )}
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

      {/* Low Stock Alert Modal */}
      {showLowStockAlert && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl border border-red-500/50 p-6 max-w-2xl w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Low Stock Alert</h3>
              </div>
              <button
                onClick={() => setShowLowStockAlert(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-300 mb-4">
              The following medicines are running low on stock and need to be restocked:
            </p>
            <div className="max-h-60 overflow-y-auto mb-6">
              <div className="space-y-2">
                {lowStockItems.map((medicine) => (
                  <div key={medicine.id} className="bg-gray-700/50 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">{medicine.name}</p>
                      <p className="text-gray-400 text-sm">
                        Current Stock: {medicine.quantity} {medicine.dosageUnit || 'units'} | 
                        Reorder Level: {medicine.reorderLevel} {medicine.dosageUnit || 'units'}
                      </p>
                    </div>
                    <Link
                      href={`/admin/medicines/edit/${medicine.id}`}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                      onClick={() => setShowLowStockAlert(false)}
                    >
                      Restock
                    </Link>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLowStockAlert(false)}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  setShowLowStockAlert(false);
                  setShowLowStockOnly(true);
                }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <Filter className="w-4 h-4" />
                View Low Stock Items
              </button>
            </div>
          </div>
        </div>
      )}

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
              Are you sure you want to delete this medicine? This action cannot be undone.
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