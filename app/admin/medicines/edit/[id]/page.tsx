"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AdminMenuBar from "@/components/AdminMenuBar";
import { 
  ArrowLeft, 
  Save, 
  Package, 
  DollarSign, 
  AlertTriangle,
  Pill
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
}

export default function EditMedicine() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    codeName: '',
    dosageForm: '',
    dosageUnit: 'MG',
    dosageStrength: '',
    rate: '',
    purchaseRate: '',
    type: '',
    quantity: '',
    reorderLevel: '',
    expiryDate: ''
  });

  const dosageUnits = [
    { value: 'MG', label: 'Milligrams (mg)' },
    { value: 'ML', label: 'Milliliters (ml)' },
    { value: 'TABLET', label: 'Tablet' },
    { value: 'CAPSULE', label: 'Capsule' },
    { value: 'DROP', label: 'Drop' },
    { value: 'G', label: 'Grams (g)' },
    { value: 'UNIT', label: 'Unit' },
    { value: 'OTHER', label: 'Other' }
  ];

  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const response = await fetch(`/api/medicines/${id}`);
        if (response.ok) {
          const medicine: Medicine = await response.json();
          
          // Format expiry date for input
          const expiryDate = medicine.expiryDate 
            ? new Date(medicine.expiryDate).toISOString().split('T')[0]
            : '';
          
          setFormData({
            name: medicine.name || '',
            codeName: medicine.codeName || '',
            dosageForm: medicine.dosageForm || '',
            dosageUnit: medicine.dosageUnit || 'MG',
            dosageStrength: medicine.dosageStrength || '',
            rate: medicine.rate.toString(),
            purchaseRate: medicine.purchaseRate?.toString() || '',
            type: medicine.type || '',
            quantity: medicine.quantity.toString(),
            reorderLevel: medicine.reorderLevel?.toString() || '',
            expiryDate
          });
        } else {
          alert('Failed to load medicine');
          router.push('/admin/medicines');
        }
      } catch (error) {
        console.error('Error fetching medicine:', error);
        alert('Error loading medicine');
        router.push('/admin/medicines');
      } finally {
        setLoading(false);
      }
    };

    fetchMedicine();
  }, [id, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
      const response = await fetch(`/api/medicines/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          rate: parseFloat(formData.rate) || 0,
          purchaseRate: parseFloat(formData.purchaseRate) || null,
          quantity: parseFloat(formData.quantity) || 0,
          reorderLevel: parseFloat(formData.reorderLevel) || null,
          expiryDate: formData.expiryDate || null,
        }),
      });

      if (response.ok) {
        router.push('/admin/medicines');
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to update medicine'}`);
      }
    } catch (error) {
      console.error('Error updating medicine:', error);
      alert('Failed to update medicine. Please try again.');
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
                <p className="text-xl text-emerald-300/70">Loading medicine data...</p>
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
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Update Medicine</h1>
              <p className="text-emerald-200/70 text-base md:text-lg">Edit medicine information</p>
            </div>
          </div>

          {/* Form */}
          <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 sm:p-8 shadow-xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-emerald-100 flex items-center gap-2">
                  <Package className="w-6 h-6 text-emerald-400" />
                  Basic Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Medicine Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="e.g., Ashwagandha"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Code Name
                    </label>
                    <input
                      type="text"
                      name="codeName"
                      value={formData.codeName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="e.g., ASH-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Type/Category
                    </label>
                    <input
                      type="text"
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="e.g., Herbal, Spice, Formulation"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Dosage Form
                    </label>
                    <input
                      type="text"
                      name="dosageForm"
                      value={formData.dosageForm}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="e.g., Powder, Syrup, Tablet"
                    />
                  </div>
                </div>
              </div>

              {/* Dosage Information */}
              <div className="space-y-6 pt-6 border-t border-emerald-500/20">
                <h2 className="text-2xl font-semibold text-emerald-100 flex items-center gap-2">
                  <Pill className="w-6 h-6 text-emerald-400" />
                  Dosage Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Dosage Unit
                    </label>
                    <select
                      name="dosageUnit"
                      value={formData.dosageUnit}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all custom-scrollbar outline-none"
                    >
                      {dosageUnits.map(unit => (
                        <option key={unit.value} value={unit.value} className="bg-emerald-900 border-none outline-none">
                          {unit.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Dosage Strength
                    </label>
                    <input
                      type="text"
                      name="dosageStrength"
                      value={formData.dosageStrength}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="e.g., 500 mg, 10 ml"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing Information */}
              <div className="space-y-6 pt-6 border-t border-emerald-500/20">
                <h2 className="text-2xl font-semibold text-emerald-100 flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-emerald-400" />
                  Pricing Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Selling Rate (per unit) *
                    </label>
                    <input
                      type="number"
                      name="rate"
                      value={formData.rate}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Purchase Rate (per unit)
                    </label>
                    <input
                      type="number"
                      name="purchaseRate"
                      value={formData.purchaseRate}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              {/* Inventory Information */}
              <div className="space-y-6 pt-6 border-t border-emerald-500/20">
                <h2 className="text-2xl font-semibold text-emerald-100 flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-emerald-400" />
                  Inventory Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Reorder Level
                    </label>
                    <input
                      type="number"
                      name="reorderLevel"
                      value={formData.reorderLevel}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="0.00"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-emerald-200/90 mb-2">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-100 placeholder-emerald-500/50 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all custom-calendar-icon"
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
                  {isSubmitting ? 'Updating Medicine...' : 'Update Medicine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
