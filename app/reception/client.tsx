"use client";

import { useState, useEffect } from 'react';
import { Calendar, RefreshCw, Search, Phone, User, Clock, Activity, AlertCircle } from 'lucide-react';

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
}

export default function ReceptionClient({ user }: { user: any }) {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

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

    const filteredAppointments = appointments.filter(app =>
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.mobile.includes(searchTerm)
    );

    return (
        <div className="mx-auto max-w-7xl">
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
                                            <div className="text-xs text-emerald-400/80 mt-0.5">{app.gender}, {app.age} yrs</div>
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
                                        <th className="p-4 rounded-tr-lg">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-emerald-500/10 relative">
                                    {filteredAppointments.map((app, idx) => (
                                        <tr key={app.id} className="hover:bg-emerald-500/10 transition-colors animate-fade-in-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                                            <td className="p-4">
                                                <div className="font-semibold text-emerald-50">{app.name}</div>
                                                <div className="text-xs text-emerald-400/80 mt-0.5">
                                                    {app.gender}, {app.age} yrs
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
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase border ${app.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                                                        app.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
                                                            'bg-red-500/10 text-red-400 border-red-500/30'
                                                    }`}>
                                                    <Activity className="w-3 h-3" />
                                                    {app.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
