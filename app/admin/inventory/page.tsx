"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminMenuBar from "@/components/AdminMenuBar";
import ReportDownloadMenu from "@/components/ReportDownloadMenu";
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
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
        <AdminMenuBar userName="Admin" />
        <main className="p-4 sm:p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-64">
              <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xl text-emerald-300/70">Loading equipment...</p>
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
            <div className="flex flex-col items-center justify-center h-96 gap-4">
              <AlertTriangle className="w-16 h-16 text-red-500/80" />
              <p className="text-xl font-bold text-red-400">{error}</p>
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
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Equipment Inventory</h1>
              <p className="text-emerald-200/70 text-base md:text-lg">Manage and track your equipment inventory</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ReportDownloadMenu
                endpoint="/api/equipment/export"
                queryParams={{
                  search: searchTerm.trim() || undefined,
                  lowStock: showLowStockOnly,
                }}
                isFiltered={Boolean(searchTerm.trim() || showLowStockOnly)}
              />
              <Link 
                href="/admin/inventory/add"
                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add New Item
              </Link>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            {/* Total Items */}
            <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 flex flex-col shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
                  <Package className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="font-bold text-emerald-200/90">Total Items</h3>
              </div>
              <p className="text-3xl font-bold text-emerald-100">{totalItems}</p>
            </div>

            {/* Total Value */}
            <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 flex flex-col shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-teal-500/20 rounded-xl border border-teal-500/30">
                  <DollarSign className="w-6 h-6 text-teal-400" />
                </div>
                <h3 className="font-bold text-emerald-200/90">Total Value</h3>
              </div>
              <p className="text-3xl font-bold text-emerald-100">{formatCurrency(totalValue)}</p>
            </div>

            {/* Low Stock Items */}
            <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-red-500/30 p-6 flex flex-col shadow-xl relative overflow-hidden">
              {lowStockItemsCount > 0 && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 rounded-bl-full border-b border-l border-red-500/30 flex items-start justify-end p-2">
                  <span className="w-3 h-3 bg-red-500 rounded-full animate-ping mr-1 mt-1"></span>
                </div>
              )}
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-red-500/20 rounded-xl border border-red-500/30">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="font-bold text-red-200/90">Low Stock Items</h3>
              </div>
              <p className="text-3xl font-bold text-red-400">{lowStockItemsCount}</p>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 mb-8 shadow-xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-lg font-bold mb-4 text-emerald-100">Search & Filter</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-400/60" />
                <input
                  type="text"
                  placeholder="Search equipment or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                />
              </div>
              <button
                onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                className={`px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 font-bold ${
                  showLowStockOnly 
                    ? 'bg-red-500/20 border border-red-500/50 text-red-300' 
                    : 'bg-emerald-900/40 border border-emerald-500/30 text-emerald-100 hover:bg-emerald-800/40 hover:border-emerald-500/50'
                }`}
              >
                <Filter className="w-5 h-5" />
                Low Stock Only
              </button>
            </div>
          </div>

          {/* Equipment Cards Grid */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            {filteredEquipments.length === 0 ? (
              <div className="text-center py-16 backdrop-blur-md bg-emerald-900/20 border border-emerald-500/20 rounded-2xl shadow-xl">
                <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
                  <Package className="w-10 h-10 text-emerald-400/80" />
                </div>
                <h3 className="text-2xl font-bold mb-3 text-emerald-100">
                  No equipment found
                </h3>
                <p className="text-emerald-300/70 mb-8 max-w-sm mx-auto">
                  {searchTerm ? 'Adjust your search queries or clear your filters.' : 'Add your first equipment to get started!'}
                </p>
                {!searchTerm && (
                  <Link 
                    href="/admin/inventory/add"
                    className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300"
                  >
                    <Plus className="w-5 h-5" />
                    Add Equipment
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredEquipments.map((equipment, idx) => {
                  const statusInfo = getStatusInfo(equipment);
                  const totalValue = equipment.rate * equipment.quantity;
                  
                  return (
                    <div
                      key={equipment.id}
                      className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 flex flex-col hover:shadow-lg hover:border-emerald-500/40 hover:bg-emerald-800/30 transition-all duration-300 animate-fade-in-up"
                      style={{ animationDelay: `${0.3 + idx * 0.05}s` }}
                    >
                      {/* Equipment Header */}
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-12 shrink-0 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl flex items-center justify-center text-emerald-950 shadow-lg relative">
                            <Settings className="w-6 h-6" />
                            {statusInfo.statusColor === 'red' && (
                              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border border-emerald-950 rounded-full"></span>
                            )}
                          </div>
                          <div className="min-w-0 pr-2">
                            <h3 className="text-lg font-bold text-emerald-100 truncate" title={equipment.name}>
                              {equipment.name}
                            </h3>
                            <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              statusInfo.statusColor === 'green' 
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}>
                              {statusInfo.status}
                            </span>
                          </div>
                        </div>

                        {/* Dropdown Menu */}
                        <div className="relative shrink-0">
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              setOpenMenuId(openMenuId === equipment.id ? null : equipment.id);
                            }}
                            className="p-2 text-emerald-400/60 hover:text-emerald-100 hover:bg-emerald-500/20 rounded-lg transition-colors"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>

                          {openMenuId === equipment.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-emerald-900/95 backdrop-blur-xl border border-emerald-500/30 rounded-xl shadow-2xl z-50 overflow-hidden">
                              <div className="py-1">
                                <Link
                                  href={`/admin/inventory/edit/${equipment.id}`}
                                  className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-800/50 transition-colors flex items-center gap-3"
                                  onClick={() => setOpenMenuId(null)}
                                >
                                  <Edit className="w-4 h-4" />
                                  Update Item
                                </Link>
                                <button
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteConfirmId(equipment.id);
                                  }}
                                  className="w-full px-4 py-3 text-left text-sm hover:bg-red-500/20 transition-colors flex items-center gap-3 text-red-400"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete Item
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {equipment.description && (
                         <div className="text-sm text-emerald-400/70 mb-5 line-clamp-2" title={equipment.description}>
                            {equipment.description}
                         </div>
                      )}

                      {/* Details Box */}
                      <div className="space-y-4 mb-5 flex-1 p-4 bg-emerald-950/40 rounded-xl border border-emerald-500/10">
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Stock</p>
                              <p className="text-base font-bold text-emerald-100">
                                {equipment.quantity} <span className="text-sm font-normal text-emerald-300/70">units</span>
                              </p>
                           </div>
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Rate</p>
                              <p className="text-base font-bold text-emerald-100">
                                {formatCurrency(equipment.rate)}
                              </p>
                           </div>
                        </div>

                        <div className="pt-3 border-t border-emerald-500/10 grid grid-cols-2 gap-4">
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Total Val</p>
                              <p className="text-sm font-bold text-teal-300">
                                {formatCurrency(totalValue)}
                              </p>
                           </div>
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Reorder</p>
                              <p className="text-sm font-bold text-emerald-100">
                                {equipment.reorderLevel ? `${equipment.reorderLevel} min` : 'N/A'}
                              </p>
                           </div>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-emerald-500/10">
                        <span className="text-xs font-medium text-emerald-400/60 flex items-center gap-1">
                          <Package className="w-3 h-3" />
                           Added {formatDate(equipment.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Low Stock Alert Modal */}
      {showLowStockAlert && (
        <div className="fixed inset-0 bg-emerald-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-emerald-900 border border-red-500/30 rounded-2xl p-6 max-w-2xl w-full mx-auto shadow-2xl animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-red-500/20 rounded-xl border border-red-500/30">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-emerald-100">Low Stock Alert</h3>
              </div>
              <button
                onClick={() => setShowLowStockAlert(false)}
                className="p-2 text-emerald-400/60 hover:text-emerald-100 hover:bg-emerald-800/50 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-emerald-300/80 mb-6 font-medium">
              The following equipment items are running low on stock and need to be restocked:
            </p>
            
            <div className="max-h-64 overflow-y-auto mb-6 pr-2 custom-scrollbar">
              <div className="space-y-3">
                {lowStockItems.map((equipment) => (
                  <div key={equipment.id} className="bg-emerald-950/50 border border-red-500/20 rounded-xl p-4 flex sm:flex-row flex-col sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-emerald-100 font-bold mb-1">{equipment.name}</p>
                      <div className="flex items-center gap-4 text-sm font-semibold">
                        <span className="text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                          Stock: {equipment.quantity} units
                        </span>
                        <span className="text-emerald-400/70">
                          Reorder at: {equipment.reorderLevel} units
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/admin/inventory/edit/${equipment.id}`}
                      className="shrink-0 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold text-sm rounded-xl transition-colors text-center"
                      onClick={() => setShowLowStockAlert(false)}
                    >
                      Restock Now
                    </Link>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-emerald-500/20">
              <button
                onClick={() => setShowLowStockAlert(false)}
                className="flex-1 px-4 py-3 bg-emerald-800/50 hover:bg-emerald-800 text-emerald-100 font-bold rounded-xl transition-colors border border-emerald-500/20"
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  setShowLowStockAlert(false);
                  setShowLowStockOnly(true);
                }}
                className="flex-[2] px-4 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Filter className="w-5 h-5" />
                Filter Low Stock Items in Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-emerald-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-emerald-900 border border-emerald-500/30 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-red-400">
                Confirm Delete
              </h3>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="p-2 text-emerald-400/60 hover:text-emerald-100 hover:bg-emerald-800/50 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-emerald-100/80 mb-8 leading-relaxed">
              Are you sure you want to delete this equipment? This action cannot be undone and will be permanently removed.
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
