"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminMenuBar from "@/components/AdminMenuBar";
import { 
  Plus, 
  Package, 
  DollarSign, 
  AlertTriangle, 
  Search,
  Filter,
  MoreVertical,
  Settings,
  Edit,
  Trash2,
  X
} from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  rate: number;
  quantity: number;
  reorderLevel: number | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export default function EquipmentInventory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showLowStockAlert, setShowLowStockAlert] = useState(false);
  const [lowStockItems, setLowStockItems] = useState<Equipment[]>([]);

  useEffect(() => {
    fetchEquipments();
  }, []);

  const fetchEquipments = async () => {
    try {
      const response = await fetch('/api/equipment');
      if (response.ok) {
        const data = await response.json();
        const equipmentsData = data.equipments || [];
        setEquipments(equipmentsData);
        
        // Check for low stock items
        const lowStockEquipments = equipmentsData.filter((equip: Equipment) => {
          return equip.reorderLevel && equip.quantity <= equip.reorderLevel;
        });
        
        if (lowStockEquipments.length > 0) {
          setLowStockItems(lowStockEquipments);
          setShowLowStockAlert(true);
        }
      } else {
        setError('Failed to fetch equipment');
      }
    } catch (err) {
      setError('Error loading equipment');
      console.error('Error fetching equipment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/equipment/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setEquipments(equipments.filter(equip => equip.id !== id));
        setDeleteConfirmId(null);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to delete equipment'}`);
      }
    } catch (error) {
      console.error('Error deleting equipment:', error);
      alert('Failed to delete equipment. Please try again.');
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

  const getStatusInfo = (equipment: Equipment) => {
    const isLowStock = equipment.reorderLevel && equipment.quantity <= equipment.reorderLevel;
    return {
      status: isLowStock ? "Low Stock" : "Good Stock",
      statusColor: isLowStock ? "red" : "green"
    };
  };

  const totalItems = equipments.length;
  const totalValue = equipments.reduce((sum, equip) => {
    const value = equip.rate * equip.quantity;
    return sum + value;
  }, 0);
  const lowStockItemsCount = equipments.filter(equip => {
    return equip.reorderLevel && equip.quantity <= equip.reorderLevel;
  }).length;

  const filteredEquipments = equipments.filter(equip => {
    const matchesSearch = equip.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (equip.description && equip.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLowStock = !showLowStockOnly || (equip.reorderLevel && equip.quantity <= equip.reorderLevel);
    
    return matchesSearch && matchesLowStock;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <AdminMenuBar userName="Admin" />
        <main className="p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-96">
              <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>Loading equipment...</p>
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
              <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Equipment Inventory</h1>
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>Manage and track your equipment inventory</p>
            </div>
            <Link 
              href="/admin/inventory/add"
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-purple-500/25"
            >
              <Plus className="w-5 h-5" />
              Add New Item
            </Link>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
          </div>

          {/* Search and Filter Section */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search equipment or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              />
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
          </div>

          {/* Equipment Table */}
          <div className="backdrop-blur-sm rounded-xl border overflow-hidden" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            {filteredEquipments.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-lg" style={{ color: 'var(--text-muted)' }}>No equipment found. Add your first equipment to get started!</p>
                <Link 
                  href="/admin/inventory/add"
                  className="mt-4 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200"
                >
                  <Plus className="w-5 h-5" />
                  Add Equipment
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
                    {filteredEquipments.map((equipment) => {
                      const statusInfo = getStatusInfo(equipment);
                      const totalValue = equipment.rate * equipment.quantity;
                      
                      return (
                        <tr key={equipment.id} className="hover:bg-gray-700/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <Settings className="w-4 h-4 text-emerald-400" />
                              <div>
                                <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{equipment.name}</div>
                                {equipment.description && (
                                  <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{equipment.description}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div style={{ color: 'var(--text-primary)' }}>{equipment.quantity}</div>
                            {equipment.reorderLevel && (
                              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                                Min: {equipment.reorderLevel}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div style={{ color: 'var(--text-primary)' }}>{formatCurrency(equipment.rate)}</div>
                            <div className="text-sm text-blue-400">Total: {formatCurrency(totalValue)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm" style={{ color: 'var(--text-primary)' }}>Added: {formatDate(equipment.createdAt)}</div>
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
                                onClick={() => setOpenMenuId(openMenuId === equipment.id ? null : equipment.id)}
                                className="text-gray-400 hover:text-white transition-colors"
                              >
                                <MoreVertical className="w-5 h-5" />
                              </button>

                              {openMenuId === equipment.id && (
                                <div className="absolute right-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl z-50">
                                  <div className="py-2">
                                    <Link
                                      href={`/admin/inventory/edit/${equipment.id}`}
                                      className="w-full px-4 py-3 text-left text-sm text-gray-300 hover:bg-gray-700/50 transition-colors flex items-center gap-3"
                                      onClick={() => setOpenMenuId(null)}
                                    >
                                      <Edit className="w-4 h-4" />
                                      Update
                                    </Link>
                                    <button
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        setDeleteConfirmId(equipment.id);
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
              The following equipment items are running low on stock and need to be restocked:
            </p>
            <div className="max-h-60 overflow-y-auto mb-6">
              <div className="space-y-2">
                {lowStockItems.map((equipment) => (
                  <div key={equipment.id} className="bg-gray-700/50 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">{equipment.name}</p>
                      <p className="text-gray-400 text-sm">
                        Current Stock: {equipment.quantity} units | 
                        Reorder Level: {equipment.reorderLevel} units
                      </p>
                    </div>
                    <Link
                      href={`/admin/inventory/edit/${equipment.id}`}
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
              Are you sure you want to delete this equipment? This action cannot be undone.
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
