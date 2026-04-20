"use client";

import { useState, useEffect } from 'react';
import { Calendar, RefreshCw, Search, Phone, User, Clock, Activity, AlertCircle, Check, X, UserPlus } from 'lucide-react';

interface DoctorUser {
    id: string;
    name: string;
    email: string | null;
    employee: {
        specialization: string | null;
    } | null;
}

interface Appointment {
    id: string;
    name: string;
    mobile: string;
    email: string | null;
    age: number | null;
    gender: string | null;
    illness: string;
    type: string;
    status: string;
    createdAt: string;
    assignedDoctor?: {
        name: string;
        email: string | null;
    } | null;
}

export default function ReceptionClient({ user }: { user: any }) {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const [assignmentModal, setAssignmentModal] = useState<Appointment | null>(null);
    const [selectedDoctorId, setSelectedDoctorId] = useState('');
    const [isAssigning, setIsAssigning] = useState(false);
    
    // Lazy fetch state
    const [doctors, setDoctors] = useState<DoctorUser[]>([]);
    const [loadingDoctors, setLoadingDoctors] = useState(false);

    const fetchAppointments = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/appointments');
            if (!res.ok) throw new Error('Failed to fetch appointments');
            const data = await res.json();
            setAppointments(data);
        } catch (err) {
            setError('Could not load appointments. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleOpenAssignModal = async (app: Appointment) => {
        setAssignmentModal(app);
        setSelectedDoctorId('');
        if (doctors.length === 0) {
            setLoadingDoctors(true);
            try {
                const res = await fetch('/api/users');
                if (res.ok) {
                    const data = await res.json();
                    const docs = data.users.filter((u: any) => u.role === 'EMPLOYEE');
                    setDoctors(docs);
                }
            } catch (err) {
                console.error("Failed to load doctors", err);
            } finally {
                setLoadingDoctors(false);
            }
        }
    };

    const handleAssignDoctor = async () => {
        if (!assignmentModal || !selectedDoctorId) return;
        setIsAssigning(true);
        try {
            const res = await fetch(`/api/appointments/${assignmentModal.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ assignedDoctorId: selectedDoctorId, status: 'CONFIRMED' })
            });
            if (!res.ok) throw new Error('Failed to assign doctor');
            await fetchAppointments();
            setAssignmentModal(null);
            setSelectedDoctorId('');
        } catch (err) {
            console.error(err);
            alert("Failed to assign doctor. Please try again.");
        } finally {
            setIsAssigning(false);
        }
    };

    const filteredAppointments = appointments.filter(app =>
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.mobile.includes(searchTerm)
    );

    return (
        <div className="mx-auto max-w-7xl relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                        <User className="w-8 h-8 text-emerald-400" />
                        Welcome, {user.name}
                    </h1>
                    <p className="text-emerald-200/80 mt-1">Reception Dashboard</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400/50" />
                        <input
                            type="text"
                            placeholder="Search patients..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-10 pl-10 pr-4 rounded-lg bg-white/10 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm w-64 text-emerald-100 placeholder:text-emerald-500/50"
                        />
                    </div>
                    <button
                        onClick={fetchAppointments}
                        className="h-10 w-10 flex items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
                        title="Refresh List"
                    >
                        <RefreshCw className={`w-4 h-4 text-emerald-400 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="rounded-xl border border-emerald-400/20 bg-black/20 backdrop-blur-sm overflow-hidden">
                <div className="p-4 border-b border-emerald-500/20 bg-emerald-900/20 flex items-center justify-between">
                    <h2 className="font-semibold text-emerald-100 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-emerald-400" />
                        Appointment Requests
                    </h2>
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                        {filteredAppointments.length} Found
                    </span>
                </div>

                {error && (
                    <div className="p-8 text-center text-red-300 flex flex-col items-center gap-2">
                        <AlertCircle className="w-8 h-8" />
                        <p>{error}</p>
                        <button onClick={fetchAppointments} className="text-sm underline hover:text-red-200">Try Again</button>
                    </div>
                )}

                {!loading && !error && filteredAppointments.length === 0 && (
                    <div className="p-12 text-center text-emerald-200/50">
                        <p className="text-lg">No appointments found</p>
                        <p className="text-sm">New appointment requests will appear here</p>
                    </div>
                )}

                {!loading && !error && filteredAppointments.length > 0 && (
                    <div className="p-4 md:p-0">
                        {/* Mobile View: Cards */}
                        <div className="md:hidden grid gap-4 animate-fade-in-up">
                            {filteredAppointments.map((app, idx) => (
                                <div key={app.id} className="bg-emerald-950/40 border border-emerald-500/20 rounded-xl p-4 flex flex-col gap-3 shadow-sm" style={{ animationDelay: `${idx * 0.05}s` }}>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="font-bold text-emerald-50 text-base">{app.name}</div>
                                            <div className="text-xs text-emerald-400/80 mt-0.5">{app.gender || 'Any'}, {app.age ? `${app.age} yrs` : 'Unknown yrs'}</div>
                                        </div>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${app.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20' :
                                                app.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-300 border-green-500/20' :
                                                    'bg-red-500/10 text-red-300 border-red-500/20'
                                            }`}>
                                            <Activity className="w-3 h-3" />
                                            {app.status}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div className="flex items-center gap-2 text-emerald-100/90">
                                            <Phone className="w-3.5 h-3.5 text-emerald-500" />
                                            {app.mobile}
                                        </div>
                                        <div className="flex items-center gap-2 text-emerald-100/90">
                                            <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                            {new Date(app.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t border-emerald-500/10">
                                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 mb-1.5">
                                            {app.type}
                                        </div>
                                        <p className="text-emerald-200/90 text-sm line-clamp-2" title={app.illness}>{app.illness}</p>
                                    </div>
                                    <div className="pt-2 border-t border-emerald-500/10 flex justify-between items-center">
                                        <div className="text-sm">
                                            {app.assignedDoctor ? (
                                                <div className="text-emerald-300 flex items-center gap-1"><User className="w-3 h-3" /> Dr. {app.assignedDoctor.name}</div>
                                            ) : (
                                                <div className="text-emerald-500/60 italic text-xs">No doctor assigned</div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => handleOpenAssignModal(app)}
                                            className="text-xs bg-emerald-500 hover:bg-emerald-400 text-black font-semibold py-1 px-3 rounded flex items-center gap-1 transition-colors"
                                        >
                                            <UserPlus className="w-3 h-3" /> {app.assignedDoctor ? 'Change' : 'Assign'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop View: Table */}
                        <div className="hidden md:block overflow-x-auto animate-fade-in">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-emerald-900/40 text-emerald-200 font-semibold text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="p-4 rounded-tl-lg">Patient Details</th>
                                        <th className="p-4">Contact</th>
                                        <th className="p-4">Type & Illness</th>
                                        <th className="p-4">Date</th>
                                        <th className="p-4">Status & Doctor</th>
                                        <th className="p-4 rounded-tr-lg text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-500/10 relative">
                                    {filteredAppointments.map((app, idx) => (
                                        <tr key={app.id} className="hover:bg-emerald-500/10 transition-colors animate-fade-in-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                                            <td className="p-4">
                                                <div className="font-semibold text-emerald-50">{app.name}</div>
                                                <div className="text-xs text-emerald-400/80 mt-0.5">
                                                    {app.gender || 'Any'}, {app.age ? `${app.age} yrs` : 'Unknown yrs'}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2 text-emerald-100">
                                                    <Phone className="w-3.5 h-3.5 text-emerald-500" />
                                                    {app.mobile}
                                                </div>
                                                {app.email && <div className="text-xs text-emerald-400/60 ml-5 mt-0.5">{app.email}</div>}
                                            </td>
                                            <td className="p-4 max-w-xs xl:max-w-md w-full">
                                                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 mb-1">
                                                    {app.type}
                                                </div>
                                                <div className="text-emerald-200/90 truncate text-xs" title={app.illness}>
                                                    {app.illness}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2 text-emerald-100">
                                                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                                    {new Date(app.createdAt).toLocaleDateString()}
                                                </div>
                                                <div className="text-xs text-emerald-400/60 ml-5 mt-0.5">
                                                    {new Date(app.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex flex-col gap-1 items-start">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase border ${app.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                                                            app.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
                                                                'bg-red-500/10 text-red-400 border-red-500/30'
                                                        }`}>
                                                        <Activity className="w-3 h-3" />
                                                        {app.status}
                                                    </span>
                                                    {app.assignedDoctor ? (
                                                        <div className="text-[11px] text-emerald-300 ml-1 mt-1 font-medium flex items-center gap-1">
                                                            <User className="w-3 h-3" /> Dr. {app.assignedDoctor.name}
                                                        </div>
                                                    ) : (
                                                        <div className="text-[11px] text-emerald-500/50 italic ml-1 mt-1">
                                                            No doctor assigned
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <button
                                                    onClick={() => handleOpenAssignModal(app)}
                                                    className="bg-emerald-500/20 hover:bg-emerald-500 hover:text-black text-emerald-400 border border-emerald-500/50 transition-colors font-medium text-xs px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
                                                >
                                                    <UserPlus className="w-3.5 h-3.5" />
                                                    {app.assignedDoctor ? 'Change Doctor' : 'Assign Doctor'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Assignment Modal */}
            {assignmentModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-emerald-950 border border-emerald-500/30 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
                        <button
                            onClick={() => setAssignmentModal(null)}
                            className="absolute top-4 right-4 text-emerald-500/50 hover:text-emerald-400 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        
                        <h3 className="text-xl font-bold text-emerald-50 mb-2">Assign Doctor</h3>
                        <p className="text-sm text-emerald-200/70 mb-6">
                            Assigning a doctor to <strong>{assignmentModal.name}</strong> for {assignmentModal.illness ? `"${assignmentModal.illness}"` : 'consultation'}.
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-emerald-300 mb-2 uppercase tracking-wide flex justify-between items-center">
                                    <span>Select Doctor</span>
                                    {loadingDoctors && <RefreshCw className="w-3 h-3 animate-spin text-emerald-400" />}
                                </label>
                                
                                <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                    {!loadingDoctors && doctors.length === 0 && (
                                        <p className="text-sm text-emerald-500/60 p-2">No users with the EMPLOYEE role found.</p>
                                    )}
                                    {doctors.map(doc => {
                                        return (
                                            <label
                                                key={doc.id}
                                                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                                    selectedDoctorId === doc.id 
                                                        ? 'bg-emerald-500/20 border-emerald-500' 
                                                        : 'bg-black/20 border-emerald-500/20 hover:bg-emerald-800/30'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="doctor"
                                                    value={doc.id}
                                                    checked={selectedDoctorId === doc.id}
                                                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                                                    className="hidden"
                                                />
                                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                                                    selectedDoctorId === doc.id ? 'border-emerald-400 bg-emerald-500' : 'border-emerald-500/50'
                                                }`}>
                                                    {selectedDoctorId === doc.id && <Check className="w-3 h-3 text-black" />}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-emerald-100">Dr. {doc.name}</div>
                                                    {doc.employee?.specialization && <div className="text-xs text-emerald-400/80">{doc.employee.specialization}</div>}
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            <button
                                onClick={handleAssignDoctor}
                                disabled={!selectedDoctorId || isAssigning || loadingDoctors}
                                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 disabled:text-emerald-500/50 text-emerald-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors mt-6"
                            >
                                {isAssigning ? (
                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <Check className="w-5 h-5" />
                                        Confirm Assignment
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
