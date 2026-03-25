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
  Settings,
  Briefcase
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

export default function EditUser({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    // User fields
    name: '',
    email: '',
    phone: '',
    role: '',
    // Employee fields
    employeeCode: '',
    designation: '',
    specialization: '',
    isDoctor: false,
    joiningDate: '',
    employeePhone: '',
    employeeEmail: '',
    salaryBase: '',
  });

  useEffect(() => {
    fetchUser();
  }, [resolvedParams.id]);

  const fetchUser = async () => {
    try {
      const response = await fetch(`/api/users/${resolvedParams.id}`);
      if (response.ok) {
        const user: User = await response.json();
        setUserData(user);
        setFormData({
          // User fields
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          role: user.role,
          // Employee fields
          employeeCode: user.employee?.employeeCode || '',
          designation: user.employee?.designation || '',
          specialization: user.employee?.specialization || '',
          isDoctor: user.employee?.isDoctor || false,
          joiningDate: user.employee?.joiningDate ? new Date(user.employee.joiningDate).toISOString().split('T')[0] : '',
          employeePhone: user.employee?.phone || '',
          employeeEmail: user.employee?.email || '',
          salaryBase: user.employee?.salaryBase.toString() || '',
        });
      } else {
        alert('Failed to fetch user data');
        router.push('/admin/employees');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      alert('Error loading user data');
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
      // Update user data
      const userResponse = await fetch(`/api/users/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || null,
          role: formData.role,
        }),
      });

      if (!userResponse.ok) {
        const error = await userResponse.json();
        alert(`Error updating user: ${error.message || 'Failed to update user'}`);
        return;
      }

      // Update employee data if it exists
      if (userData?.employee) {
        const employeeResponse = await fetch(`/api/employees/${userData.employee.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            employeeCode: formData.employeeCode,
            designation: formData.designation,
            specialization: formData.specialization || null,
            isDoctor: formData.isDoctor,
            joiningDate: formData.joiningDate || null,
            phone: formData.employeePhone || null,
            email: formData.employeeEmail || null,
            salaryBase: parseFloat(formData.salaryBase) || 0,
            userId: resolvedParams.id,
          }),
        });

        if (!employeeResponse.ok) {
          const error = await employeeResponse.json();
          alert(`Error updating employee data: ${error.message || 'Failed to update employee'}`);
          return;
        }
      } else if (formData.employeeCode && formData.designation) {
        // Create new employee profile if it doesn't exist
        const employeeResponse = await fetch('/api/employees', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            employeeCode: formData.employeeCode,
            designation: formData.designation,
            specialization: formData.specialization || null,
            isDoctor: formData.isDoctor,
            joiningDate: formData.joiningDate || null,
            phone: formData.employeePhone || null,
            email: formData.employeeEmail || null,
            salaryBase: parseFloat(formData.salaryBase) || 0,
            userId: resolvedParams.id,
          }),
        });

        if (!employeeResponse.ok) {
          const error = await employeeResponse.json();
          alert(`Error creating employee profile: ${error.message || 'Failed to create employee'}`);
          return;
        }
      }

      // Redirect back to employees list
      router.push('/admin/employees');
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <AdminMenuBar userName="Admin" />
        <main className="p-8">
          <div className="mx-auto max-w-4xl">
            <div className="flex items-center justify-center h-64">
              <div className="text-lg">Loading user data...</div>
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
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => router.back()}
              className="p-2 bg-gray-800/50 border border-gray-700/50 rounded-lg hover:bg-gray-700/50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Edit User</h1>
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>Update user and employee information</p>
            </div>
          </div>

          {/* Form */}
          <div className="backdrop-blur-sm rounded-xl border p-8" style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* User Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <User className="w-6 h-6 text-emerald-400" />
                  User Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="Enter full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="user@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="+91 9876543210"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Role *
                    </label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="DOCTOR">Doctor</option>
                      <option value="EMPLOYEE">Employee</option>
                      <option value="PATIENT">Patient</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Employee Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Briefcase className="w-6 h-6 text-emerald-400" />
                  Employee Information
                  <span className="text-sm font-normal text-gray-400">
                    ({userData?.employee ? 'Update existing profile' : 'Create new profile'})
                  </span>
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Employee Code
                    </label>
                    <input
                      type="text"
                      name="employeeCode"
                      value={formData.employeeCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="e.g., EMP001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Designation
                    </label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="e.g., Doctor, Nurse, Receptionist"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Specialization
                    </label>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="e.g., Cardiology, General Medicine"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Role Type
                    </label>
                    <select
                      name="isDoctor"
                      value={formData.isDoctor.toString()}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      <option value="false">Staff</option>
                      <option value="true">Doctor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Joining Date
                    </label>
                    <input
                      type="date"
                      name="joiningDate"
                      value={formData.joiningDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Base Salary
                    </label>
                    <input
                      type="number"
                      name="salaryBase"
                      value={formData.salaryBase}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Employee Phone
                    </label>
                    <input
                      type="tel"
                      name="employeePhone"
                      value={formData.employeePhone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="+91 9876543210"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                      Employee Email
                    </label>
                    <input
                      type="email"
                      name="employeeEmail"
                      value={formData.employeeEmail}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                      style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                      placeholder="employee@example.com"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-5 h-5" />
                  {isSubmitting ? 'Updating User...' : 'Update User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
