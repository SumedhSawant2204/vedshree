"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminMenuBar from "@/components/AdminMenuBar";
import ReportDownloadMenu from "@/components/ReportDownloadMenu";
import { formatMedicineDisplayName } from "@/app/lib/medicine";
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

  const baseNameCounts = medicines.reduce((map, med) => {
    const key = formatMedicineDisplayName(med.name).toLowerCase();
    map.set(key, (map.get(key) || 0) + 1);
    return map;
  }, new Map<string, number>());

  const filteredMedicines = medicines.filter(med => {
    const searchLower = searchTerm.toLowerCase();
    const displayName = formatMedicineDisplayName(med.name).toLowerCase();
    const matchesSearch = med.name.toLowerCase().includes(searchLower) ||
                         displayName.includes(searchLower) ||
                         (med.type && med.type.toLowerCase().includes(searchLower));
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
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
        <AdminMenuBar userName="Admin" />
        <main className="p-4 sm:p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-center h-64">
              <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xl text-emerald-300/70">Loading medicines...</p>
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
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Medicines Inventory</h1>
              <p className="text-emerald-200/70 text-base md:text-lg">Manage and track your medicine inventory</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ReportDownloadMenu
                endpoint="/api/medicines/export"
                queryParams={{
                  search: searchTerm.trim() || undefined,
                  lowStock: showLowStockOnly,
                  expiringSoon: showExpiringSoon,
                }}
                isFiltered={Boolean(
                  searchTerm.trim() || showLowStockOnly || showExpiringSoon
                )}
              />
              <Link 
                href="/admin/medicines/add"
                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add New Item
              </Link>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6 mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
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
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-red-500/20 rounded-xl border border-red-500/30">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="font-bold text-red-200/90">Low Stock</h3>
              </div>
              <p className="text-3xl font-bold text-red-400">{lowStockItemsCount}</p>
            </div>

            {/* Expiring Soon */}
            <button 
              onClick={() => setShowExpiringSoon(!showExpiringSoon)}
              className={`text-left backdrop-blur-md rounded-2xl p-6 flex flex-col shadow-xl transition-all duration-200 hover:-translate-y-1 ${
                showExpiringSoon 
                  ? 'bg-amber-500/10 border-2 border-amber-500/50 shadow-amber-500/20' 
                  : 'bg-emerald-900/20 border border-emerald-500/20 hover:border-amber-500/30'
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-amber-500/20 rounded-xl border border-amber-500/30">
                  <Calendar className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="font-bold text-amber-200/90">Expiring Soon</h3>
              </div>
              <p className="text-3xl font-bold text-amber-400">{expiringSoon}</p>
              {showExpiringSoon && (
                <p className="text-xs text-amber-300 mt-2 font-medium">Click to filter expiring items</p>
              )}
            </button>

            {/* Reports */}
            <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 flex flex-col shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-purple-500/20 rounded-xl border border-purple-500/30">
                  <BarChart3 className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-bold text-emerald-200/90">Reports</h3>
              </div>
              <p className="text-lg font-bold mb-1 text-emerald-100">Analytics</p>
              <p className="text-sm text-emerald-300/70">Generate inventory reports</p>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 mb-8 shadow-xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-lg font-bold mb-4 text-emerald-100">Search & Filter</h2>
            <div className="flex flex-col sm:flex-row flex-wrap gap-4">
              <div className="flex-1 relative min-w-[250px]">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-400/60" />
                <input
                  type="text"
                  placeholder="Search items or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                />
              </div>
              <div className="relative">
                <button className="h-full px-6 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl transition-all flex items-center gap-3 text-emerald-100 font-bold hover:bg-emerald-800/40">
                  {filterCategory}
                  <ChevronDown className="w-4 h-4 text-emerald-400/80" />
                </button>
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
              <button
                onClick={() => setShowExpiringSoon(!showExpiringSoon)}
                className={`px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 font-bold ${
                  showExpiringSoon 
                    ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300' 
                    : 'bg-emerald-900/40 border border-emerald-500/30 text-emerald-100 hover:bg-emerald-800/40 hover:border-emerald-500/50'
                }`}
              >
                <Calendar className="w-5 h-5" />
                Expiring Soon
              </button>
            </div>
          </div>

          {/* Inventory Cards Grid */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            {filteredMedicines.length === 0 ? (
              <div className="text-center py-16 backdrop-blur-md bg-emerald-900/20 border border-emerald-500/20 rounded-2xl shadow-xl">
                <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
                  <Gem className="w-10 h-10 text-emerald-400/80" />
                </div>
                <h3 className="text-2xl font-bold mb-3 text-emerald-100">
                  No medicines found
                </h3>
                <p className="text-emerald-300/70 mb-8 max-w-sm mx-auto">
                  {searchTerm ? 'Adjust your search queries or clear your filters.' : 'Add your first medicine to get started!'}
                </p>
                {!searchTerm && (
                  <Link 
                    href="/admin/medicines/add"
                    className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300"
                  >
                    <Plus className="w-5 h-5" />
                    Add Medicine
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredMedicines.map((medicine, idx) => {
                  const statusInfo = getStatusInfo(medicine);
                  const unit = medicine.dosageUnit || 'unit';
                  const totalValue = medicine.rate * medicine.quantity;
                  const isExpiring = medicine.expiryDate && isExpiringSoon(medicine.expiryDate);
                  
                  return (
                    <div
                      key={medicine.id}
                      className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 flex flex-col hover:shadow-lg hover:border-emerald-500/40 hover:bg-emerald-800/30 transition-all duration-300 animate-fade-in-up"
                      style={{ animationDelay: `${0.3 + idx * 0.05}s` }}
                    >
                      {/* Medicine Header */}
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-12 shrink-0 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl flex items-center justify-center text-emerald-950 shadow-lg relative">
                            <Gem className="w-6 h-6" />
                            {statusInfo.statusColor === 'red' && (
                              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border border-emerald-950 rounded-full"></span>
                            )}
                            {isExpiring && statusInfo.statusColor !== 'red' && (
                              <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 border border-emerald-950 rounded-full"></span>
                            )}
                          </div>
                          <div className="min-w-0 pr-2">
                            {(() => {
                              const displayName = formatMedicineDisplayName(medicine.name);
                              const isDuplicate = (baseNameCounts.get(displayName.toLowerCase()) || 0) > 1;
                              return (
                                <>
                                  <h3 className="text-lg font-bold text-emerald-100 truncate" title={medicine.name}>
                                    {displayName}
                                  </h3>
                                  {isDuplicate && medicine.name !== displayName && (
                                    <p className="text-[11px] text-emerald-300/60 truncate" title={medicine.name}>
                                      {medicine.name}
                                    </p>
                                  )}
                                </>
                              );
                            })()}
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs font-semibold text-emerald-400/80 truncate">
                                {medicine.type || 'Uncategorized'}
                              </span>
                              <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                statusInfo.statusColor === 'green' 
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                                  : 'bg-red-500/20 text-red-300 border border-red-500/30'
                              }`}>
                                {statusInfo.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Dropdown Menu */}
                        <div className="relative shrink-0">
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              setOpenMenuId(openMenuId === medicine.id ? null : medicine.id);
                            }}
                            className="p-2 text-emerald-400/60 hover:text-emerald-100 hover:bg-emerald-500/20 rounded-lg transition-colors"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>

                          {openMenuId === medicine.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-emerald-900/95 backdrop-blur-xl border border-emerald-500/30 rounded-xl shadow-2xl z-50 overflow-hidden">
                              <div className="py-1">
                                <Link
                                  href={`/admin/medicines/edit/${medicine.id}`}
                                  className="w-full px-4 py-3 text-left text-sm text-emerald-100 hover:bg-emerald-800/50 transition-colors flex items-center gap-3"
                                  onClick={() => setOpenMenuId(null)}
                                >
                                  <Edit className="w-4 h-4" />
                                  Update Item
                                </Link>
                                <button
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteConfirmId(medicine.id);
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

                      {/* Details Box */}
                      <div className="space-y-4 mb-5 flex-1 p-4 bg-emerald-950/40 rounded-xl border border-emerald-500/10">
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Stock</p>
                              <p className="text-base font-bold text-emerald-100">
                                {medicine.quantity} <span className="text-sm font-normal text-emerald-300/70">{unit}s</span>
                              </p>
                           </div>
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Rate</p>
                              <p className="text-base font-bold text-emerald-100 text-truncate">
                                {formatCurrency(medicine.rate)} <span className="text-xs font-normal text-emerald-400/60">/{unit}</span>
                              </p>
                           </div>
                        </div>

                        <div className="pt-3 border-t border-emerald-500/10 grid grid-cols-2 gap-4">
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Total</p>
                              <p className="text-sm font-bold text-teal-300">
                                {formatCurrency(totalValue)}
                              </p>
                           </div>
                           <div>
                              <p className="text-xs font-semibold text-emerald-400/60 uppercase tracking-wider mb-1">Stock Min</p>
                              <p className="text-sm font-bold text-emerald-100">
                                {medicine.reorderLevel ? `${medicine.reorderLevel} ${unit}s` : 'N/A'}
                              </p>
                           </div>
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="flex flex-col gap-2 pt-3 border-t border-emerald-500/10">
                        <div className="flex justify-between items-center text-xs">
                           <span className={`font-semibold flex items-center gap-1 ${isExpiring ? 'text-amber-400 border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 rounded' : 'text-emerald-400/70'}`}>
                              <Calendar className="w-3 h-3" />
                              {medicine.expiryDate 
                                ? `Exp: ${formatDate(medicine.expiryDate)}` 
                                : 'No expiry'}
                           </span>
                           <span className="text-emerald-400/50">
                             Added {formatDate(medicine.createdAt)}
                           </span>
                        </div>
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
              The following medicines are running low on stock and need to be restocked:
            </p>
            <div className="max-h-64 overflow-y-auto mb-6 pr-2 custom-scrollbar">
              <div className="space-y-3">
                {lowStockItems.map((medicine) => (
                  <div key={medicine.id} className="bg-emerald-950/50 border border-red-500/20 rounded-xl p-4 flex sm:flex-row flex-col sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-emerald-100 font-bold mb-1" title={medicine.name}>{formatMedicineDisplayName(medicine.name)}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
                        <span className="text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                          Stock: {medicine.quantity} {medicine.dosageUnit || 'units'}
                        </span>
                        <span className="text-emerald-400/70">
                          Reorder at: {medicine.reorderLevel} {medicine.dosageUnit || 'units'}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/admin/medicines/edit/${medicine.id}`}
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
              <h3 className="text-xl font-bold text-red-400">Confirm Delete</h3>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="p-2 text-emerald-400/60 hover:text-emerald-100 hover:bg-emerald-800/50 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-emerald-100/80 mb-8 leading-relaxed">
              Are you sure you want to delete this medicine? This action cannot be undone and will be permanently removed.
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