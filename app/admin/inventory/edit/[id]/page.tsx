"use client";

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import AdminMenuBar from "@/components/AdminMenuBar";
import { 
  ArrowLeft, 
  Save,
  Package,
  DollarSign,
  AlertTriangle,
  Settings
} from 'lucide-react';

export default function EditEquipment({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    rate: '',
    quantity: '',
    reorderLevel: '',
    description: ''
  });

  useEffect(() => {
    fetchEquipment();
  }, [resolvedParams.id]);

  const fetchEquipment = async () => {
    try {
      const response = await fetch(`/api/equipment/${resolvedParams.id}`);
      if (response.ok) {
        const data = await response.json();
        const equipment = data.equipment || data;
        setFormData({
          name: equipment.name || '',
          rate: equipment.rate ? equipment.rate.toString() : '',
          quantity: equipment.quantity ? equipment.quantity.toString() : '0',
          reorderLevel: equipment.reorderLevel ? equipment.reorderLevel.toString() : '',
          description: equipment.description || ''
        });
      } else {
        alert('Failed to fetch equipment data');
        router.push('/admin/inventory');
      }
    } catch (error) {
      console.error('Error fetching equipment:', error);
      alert('Error loading equipment data');
      router.push('/admin/inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/equipment/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          rate: parseFloat(formData.rate) || 0,
          quantity: parseInt(formData.quantity) || 0,
          reorderLevel: formData.reorderLevel ? parseInt(formData.reorderLevel) : null,
        }),
      });

      if (response.ok) {
        // Redirect back to equipment inventory
        router.push('/admin/inventory');
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to update equipment'}`);
      }
    } catch (error) {
      console.error('Error updating equipment:', error);
      alert('Failed to update equipment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-emerald-100">
        <AdminMenuBar userName="Admin" />
        <main className="p-4 sm:p-6 md:p-8">
          <div className="mx-auto max-w-4xl">
            <div className="flex items-center justify-center h-64">
              <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xl text-emerald-300/70">Loading equipment data...</p>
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
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => router.back()}
              className="p-2 bg-emerald-900/50 border border-emerald-500/30 rounded-xl hover:bg-emerald-800/50 hover:border-emerald-500/60 transition-all text-emerald-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Edit Equipment</h1>
              <p className="text-emerald-200/70 text-base md:text-lg">Update equipment information in your inventory</p>
            </div>
          </div>

          {/* Form */}
          <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 sm:p-8 shadow-xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold flex items-center gap-2 text-emerald-100">
                  <Settings className="w-6 h-6 text-emerald-400" />
                  Basic Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Equipment Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="e.g., Massage Table"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Description
                    </label>
                    <input
                      type="text"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="Brief description of the equipment"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing Information */}
              <div className="space-y-6 pt-6 border-t border-emerald-500/20">
                <h2 className="text-2xl font-semibold flex items-center gap-2 text-emerald-100">
                  <DollarSign className="w-6 h-6 text-emerald-400" />
                  Pricing Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Rate (per unit) *
                    </label>
                    <input
                      type="number"
                      name="rate"
                      value={formData.rate}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              {/* Inventory Information */}
              <div className="space-y-6 pt-6 border-t border-emerald-500/20">
                <h2 className="text-2xl font-semibold flex items-center gap-2 text-emerald-100">
                  <AlertTriangle className="w-6 h-6 text-emerald-400" />
                  Inventory Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Reorder Level
                    </label>
                    <input
                      type="number"
                      name="reorderLevel"
                      value={formData.reorderLevel}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="Minimum stock level"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-8 border-t border-emerald-500/20">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full md:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-emerald-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-500 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  <Save className="w-5 h-5" />
                  {isSubmitting ? 'Updating Equipment...' : 'Update Equipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
