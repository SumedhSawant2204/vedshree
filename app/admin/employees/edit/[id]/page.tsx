"use client";

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import AdminMenuBar from "@/components/AdminMenuBar";
import { 
  ArrowLeft, 
  Save, 
  User, 
  DollarSign, 
  Calendar,
  Phone,
  Mail,
  Settings
} from 'lucide-react';

interface Employee {
  id: string;
  employeeCode: string;
  designation: string;
  specialization: string | null;
  isDoctor: boolean;
  joiningDate: Date | null;
  phone: string | null;
  email: string | null;
  salaryBase: number;
  userId: string | null;
}

export default function EditEmployee({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    employeeCode: '',
    designation: '',
    specialization: '',
    isDoctor: false,
    joiningDate: '',
    phone: '',
    email: '',
    salaryBase: '',
    userId: ''
  });

  useEffect(() => {
    fetchEmployee();
  }, [resolvedParams.id]);

  const fetchEmployee = async () => {
    try {
      const response = await fetch(`/api/employees/${resolvedParams.id}`);
      if (response.ok) {
        const employee: Employee = await response.json();
        setFormData({
          employeeCode: employee.employeeCode,
          designation: employee.designation,
          specialization: employee.specialization || '',
          isDoctor: employee.isDoctor,
          joiningDate: employee.joiningDate ? new Date(employee.joiningDate).toISOString().split('T')[0] : '',
          phone: employee.phone || '',
          email: employee.email || '',
          salaryBase: employee.salaryBase.toString(),
          userId: employee.userId || ''
        });
      } else {
        alert('Failed to fetch employee data');
        router.push('/admin/employees');
      }
    } catch (error) {
      console.error('Error fetching employee:', error);
      alert('Error loading employee data');
      router.push('/admin/employees');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/employees/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          salaryBase: parseFloat(formData.salaryBase) || 0,
          joiningDate: formData.joiningDate || null,
          userId: formData.userId || null,
        }),
      });

      if (response.ok) {
        // Redirect back to employees list
        router.push('/admin/employees');
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || 'Failed to update employee'}`);
      }
    } catch (error) {
      console.error('Error updating employee:', error);
      alert('Failed to update employee. Please try again.');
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
                <p className="text-xl text-emerald-300/70">Loading employee data...</p>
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
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">Edit Employee</h1>
              <p className="text-emerald-200/70 text-base md:text-lg">Update employee information</p>
            </div>
          </div>

          {/* Form */}
          <div className="backdrop-blur-md bg-emerald-900/20 rounded-2xl border border-emerald-500/20 p-6 sm:p-8 shadow-xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold flex items-center gap-2 text-emerald-100">
                  <User className="w-6 h-6 text-emerald-400" />
                  Basic Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Employee Code *
                    </label>
                    <input
                      type="text"
                      name="employeeCode"
                      value={formData.employeeCode}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="e.g., EMP001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Designation *
                    </label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="e.g., Doctor, Nurse, Receptionist"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Specialization
                    </label>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="e.g., Cardiology, General Medicine"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Role Type
                    </label>
                    <select
                      name="isDoctor"
                      value={formData.isDoctor.toString()}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 transition-all"
                    >
                      <option value="false">Staff</option>
                      <option value="true">Doctor</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-6 pt-6 border-t border-emerald-500/20">
                <h2 className="text-2xl font-semibold flex items-center gap-2 text-emerald-100">
                  <Phone className="w-6 h-6 text-emerald-400" />
                  Contact Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="+91 9876543210"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="employee@example.com"
                    />
                  </div>
                </div>
              </div>

              {/* Employment Information */}
              <div className="space-y-6 pt-6 border-t border-emerald-500/20">
                <h2 className="text-2xl font-semibold flex items-center gap-2 text-emerald-100">
                  <Calendar className="w-6 h-6 text-emerald-400" />
                  Employment Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Joining Date
                    </label>
                    <input
                      type="date"
                      name="joiningDate"
                      value={formData.joiningDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 transition-all [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-emerald-200/90">
                      Base Salary
                    </label>
                    <input
                      type="number"
                      name="salaryBase"
                      value={formData.salaryBase}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-emerald-100 placeholder:text-emerald-500/50 transition-all"
                      placeholder="0.00"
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
                  {isSubmitting ? 'Updating Employee...' : 'Update Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
