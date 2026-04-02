"use client";

import { useState, useEffect, useRef } from 'react';
import { Leaf, Activity, Heart, Sparkles, Shield, TrendingUp, Users, Calendar, Package, CreditCard, Bell, UserCheck, Menu, X } from 'lucide-react';

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const featuresRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in-up');
          entry.target.classList.remove('opacity-0', 'translate-y-8');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
      observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
    gender: '',
    dob: '',
    age: '',
    maritalStatus: '',
    illness: '',
    type: 'GENERAL'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const calculateAge = (dob: string) => {
    if (!dob) return '';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentForm)
      });
      if (res.ok) {
        alert('Appointment request sent successfully!');
        setIsAppointmentOpen(false);
        setAppointmentForm({
          name: '', mobile: '', email: '', address: '', gender: '', dob: '', age: '', maritalStatus: '', illness: '', type: 'GENERAL'
        });
      } else {
        alert('Failed to book appointment.');
      }
    } catch (error) {
      console.error(error);
      alert('An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 text-white overflow-hidden pt-20">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-green-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-emerald-950/40 border-b border-emerald-500/20">
        <nav className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-400 to-green-500 shadow-lg shadow-emerald-500/30 flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
                <Leaf className="w-6 h-6 text-emerald-950" />
              </div>
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 blur-md opacity-50 group-hover:opacity-75 transition-opacity" />
            </div>
            <span className="text-2xl font-bold tracking-wide bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
              Vedshree
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-emerald-100/80">
            <a href="#features" className="hover:text-emerald-200 transition-colors relative group">
              Overview
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </a>
            <a href="#erp" className="hover:text-emerald-200 transition-colors relative group">
              Location
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </a>
            <a href="#pricing" className="hover:text-emerald-200 transition-colors relative group">
              Treatments
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </a>
            <button onClick={() => setIsAppointmentOpen(true)} className="hover:text-emerald-200 transition-colors relative group">
              Book Appointment
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </button>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <a
              href="/login"
              className="px-5 h-10 rounded-lg border border-emerald-400/30 text-emerald-100 hover:border-emerald-400 hover:bg-emerald-400/10 hover:-translate-y-0.5 transition-all text-sm flex items-center"
            >
              Log in
            </a>
            <a
              href="/signup"
              className="px-5 h-10 rounded-lg bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-semibold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105 transition-all duration-300 text-sm flex items-center"
            >
              Sign up
            </a>
          </div>
          
          <button 
            className="md:hidden p-2 text-emerald-100 hover:text-emerald-400 focus:outline-none transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 right-0 bg-emerald-950/95 backdrop-blur-xl border-b border-emerald-500/20 p-6 flex flex-col gap-6 animate-fade-in border-t border-emerald-500/10 shadow-2xl">
            <div className="flex flex-col gap-4 text-emerald-100/90 text-lg font-medium">
              <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-emerald-400 transition-colors">Overview</a>
              <a href="#erp" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-emerald-400 transition-colors">Location</a>
              <a href="#pricing" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-emerald-400 transition-colors">Treatments</a>
              <button 
                onClick={() => { setIsAppointmentOpen(true); setIsMobileMenuOpen(false); }} 
                className="text-left w-full hover:text-emerald-400 transition-colors"
              >
                Book Appointment
              </button>
            </div>
            <div className="h-px bg-emerald-500/20 w-full" />
            <div className="flex flex-col gap-3">
              <a href="/login" className="w-full text-center py-3 rounded-xl border border-emerald-400/30 hover:bg-emerald-400/10 transition-colors font-medium">
                Log in
              </a>
              <a href="/signup" className="w-full text-center py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-emerald-950 font-bold shadow-lg shadow-emerald-500/30 transition-all">
                Sign up
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2310b981' fill-opacity='0.3'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="mx-auto max-w-7xl px-6 py-32 md:py-40 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 backdrop-blur-sm px-4 py-2 text-sm text-emerald-200 mb-8 animate-fade-in">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Harmonizing tradition with technology</span>
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-r from-emerald-200 via-teal-100 to-green-200 bg-clip-text text-transparent animate-fade-in-up">
              Ayurvedic Clinic Management, Reimagined
            </h1>
            <p className="text-lg md:text-xl text-emerald-100/90 leading-relaxed max-w-3xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              Vedshree unifies patient care, Panchakarma treatments, herbal inventory, diet planning, and billing into one beautiful, purpose-built ERP for Ayurvedic clinics.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <button
                onClick={() => setIsAppointmentOpen(true)}
                className="group px-8 h-14 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-semibold hover:shadow-2xl hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                Book Appointment
                <Calendar className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </button>
              <a
                href="#erp"
                className="px-8 h-14 rounded-xl border-2 border-emerald-400/40 text-emerald-100 hover:border-emerald-400 hover:bg-emerald-400/10 backdrop-blur-sm transition-all flex items-center gap-2"
              >
                <Activity className="w-5 h-5" />
                Explore Features
              </a>
            </div>

            {/* Floating Elements */}
            <div className="mt-16 md:mt-24 relative h-48 md:h-64">
              <div className="absolute top-0 left-[10%] md:left-1/4 animate-float">
                <div className="bg-emerald-500/10 backdrop-blur-md rounded-2xl p-4 border border-emerald-400/30 shadow-lg shadow-emerald-500/20">
                  <Leaf className="w-6 h-6 md:w-8 md:h-8 text-emerald-300" />
                </div>
              </div>
              <div className="absolute top-10 right-[10%] md:right-1/4 animate-float" style={{ animationDelay: '0.5s' }}>
                <div className="bg-teal-500/10 backdrop-blur-md rounded-2xl p-4 border border-teal-400/30 shadow-lg shadow-teal-500/20">
                  <Heart className="w-6 h-6 md:w-8 md:h-8 text-teal-300" />
                </div>
              </div>
              <div className="absolute bottom-0 left-1/3 md:left-1/3 animate-float" style={{ animationDelay: '1s' }}>
                <div className="bg-green-500/10 backdrop-blur-md rounded-2xl p-4 border border-green-400/30 shadow-lg shadow-green-500/20">
                  <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-green-300" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" ref={featuresRef} className="mx-auto max-w-7xl px-6 py-20 md:py-32 relative">
        <div className="text-center mb-16 reveal-on-scroll opacity-0 translate-y-8 transition-all duration-700">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent">
            Complete Ayurvedic Practice Management
          </h2>
          <p className="text-emerald-100/80 text-lg max-w-2xl mx-auto">
            Every tool you need to deliver holistic care and run efficient operations
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Users,
              title: "Patient & Prakriti Analysis",
              desc: "Complete patient records with Prakriti assessment, case sheets, visit history, and constitutional tracking.",
              color: "emerald"
            },
            {
              icon: Activity,
              title: "Panchakarma & Treatments",
              desc: "Manage Panchakarma procedures, Abhyanga, Shirodhara, and custom treatment protocols with scheduling.",
              color: "teal"
            },
            {
              icon: Package,
              title: "Herbal Inventory",
              desc: "Track herbs, churnas, oils, and formulations with batch management, expiry alerts, and usage patterns.",
              color: "green"
            },
            {
              icon: Heart,
              title: "Diet & Lifestyle Plans",
              desc: "Create personalized Ahara plans, seasonal routines, and Dinacharya recommendations for each patient.",
              color: "emerald"
            },
            {
              icon: CreditCard,
              title: "Billing & Payments",
              desc: "Generate detailed bills for consultations, treatments, medicines, and packages with flexible payment options.",
              color: "teal"
            },
            {
              icon: Calendar,
              title: "Smart Scheduling",
              desc: "Appointment booking with treatment duration tracking, follow-up reminders, and practitioner availability.",
              color: "green"
            },
            {
              icon: Bell,
              title: "Intelligent Alerts",
              desc: "Low-stock notifications, payment reminders, follow-up nudges, and treatment completion alerts.",
              color: "emerald"
            },

          ].map((feature, idx) => {
            const Icon = feature.icon;
            // The template literals for color classes can be risky if unused in Tailwind context without safelisting.
            // But if they are working, we'll keep them or use the explicit colors inside style or just inline them.
            // For safelisting, it's better to explicitly provide full classes or map them.
            return (
              <div
                key={feature.title}
                className="reveal-on-scroll opacity-0 translate-y-8 group rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-900/30 to-teal-900/10 backdrop-blur-md p-6 hover:border-emerald-400/60 hover:bg-emerald-900/40 hover:shadow-2xl hover:shadow-emerald-500/20 hover:-translate-y-2 transition-all duration-300"
                style={{ animationDelay: `${idx * 0.15}s` }}
              >
                <div className={`inline-flex p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/30 mb-4 group-hover:scale-110 group-hover:bg-emerald-400/30 transition-all duration-300`}>
                  <Icon className={`w-6 h-6 text-emerald-300`} />
                </div>
                <h3 className="text-xl font-semibold text-emerald-100 mb-2">{feature.title}</h3>
                <p className="text-emerald-200/70 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>



      {/* Footer */}
      <footer id="contact" className="border-t border-emerald-400/20 bg-emerald-950/40 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-400 to-green-500 shadow-lg flex items-center justify-center">
                <Leaf className="w-6 h-6 text-emerald-950" />
              </div>
              <div>
                <p className="text-xl font-bold text-emerald-100">Vedshree</p>
                <p className="text-xs text-emerald-300/70">Ayurvedic Practice Management</p>
              </div>
            </div>
            <div className="flex gap-8 text-sm text-emerald-200/70">
              <a className="hover:text-emerald-200 transition-colors" href="#">Privacy</a>
              <a className="hover:text-emerald-200 transition-colors" href="#">Terms</a>
              <a className="hover:text-emerald-200 transition-colors" href="mailto:hello@vedshree.app">Contact</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-emerald-400/20 text-center text-sm text-emerald-300/70">
            <p>© {new Date().getFullYear()} Vedshree. Empowering Ayurvedic excellence.</p>
          </div>
        </div>
      </footer>

      {/* Appointment Modal */}
      {isAppointmentOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-gradient-to-br from-emerald-900 to-teal-900 border border-emerald-500/30 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative animate-fade-in-up">
            <div className="p-6 border-b border-emerald-500/20 flex items-center justify-between flex-shrink-0 bg-emerald-900/50">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-200 to-teal-200 bg-clip-text text-transparent flex items-center gap-2">
                <Calendar className="w-6 h-6 text-emerald-400" />
                Book Appointment
              </h2>
              <button
                onClick={() => setIsAppointmentOpen(false)}
                className="text-emerald-300 hover:text-white transition-colors p-1"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleBookAppointment} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Patient Name *</label>
                    <input
                      type="text"
                      required
                      value={appointmentForm.name}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, name: e.target.value })}
                      className="w-full h-12 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 px-4 text-emerald-100 placeholder:text-emerald-500/50"
                      placeholder="Enter full name"
                    />
                  </div>

                  {/* Mobile */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={appointmentForm.mobile}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, mobile: e.target.value })}
                      className="w-full h-12 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 px-4 text-emerald-100 placeholder:text-emerald-500/50"
                      placeholder="Enter mobile number"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Email Address</label>
                    <input
                      type="email"
                      value={appointmentForm.email}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, email: e.target.value })}
                      className="w-full h-12 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 px-4 text-emerald-100 placeholder:text-emerald-500/50"
                      placeholder="Enter email address"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Gender</label>
                    <select
                      value={appointmentForm.gender}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, gender: e.target.value })}
                      className="w-full h-12 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 px-4 text-emerald-100"
                    >
                      <option value="" disabled>Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>

                  {/* DOB */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Date of Birth</label>
                    <input
                      type="date"
                      value={appointmentForm.dob}
                      onChange={(e) => {
                        const dob = e.target.value;
                        const age = calculateAge(dob);
                        setAppointmentForm({ ...appointmentForm, dob, age });
                      }}
                      className="w-full h-12 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 px-4 text-emerald-100"
                    />
                  </div>

                  {/* Age */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Age</label>
                    <input
                      type="number"
                      readOnly
                      value={appointmentForm.age}
                      className="w-full h-12 rounded-lg bg-black/20 border border-emerald-500/20 px-4 text-emerald-100/50 cursor-not-allowed"
                      placeholder="Auto-calculated"
                    />
                  </div>

                  {/* Marital Status */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Marital Status</label>
                    <select
                      value={appointmentForm.maritalStatus}
                      onChange={(e) => setAppointmentForm({ ...appointmentForm, maritalStatus: e.target.value })}
                      className="w-full h-12 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 px-4 text-emerald-100"
                    >
                      <option value="" disabled>Select Status</option>
                      <option value="SINGLE">Single</option>
                      <option value="MARRIED">Married</option>
                      <option value="DIVORCED">Divorced</option>
                      <option value="WIDOWED">Widowed</option>
                    </select>
                  </div>

                  {/* Type */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-emerald-200">Patient Type</label>
                    <div className="flex gap-4 pt-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          value="GENERAL"
                          checked={appointmentForm.type === 'GENERAL'}
                          onChange={() => setAppointmentForm({ ...appointmentForm, type: 'GENERAL' })}
                          className="w-4 h-4 text-emerald-500 border-emerald-500 focus:ring-emerald-500 bg-black/20"
                        />
                        <span className="text-emerald-100">General</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          value="INFERTILITY"
                          checked={appointmentForm.type === 'INFERTILITY'}
                          onChange={() => setAppointmentForm({ ...appointmentForm, type: 'INFERTILITY' })}
                          className="w-4 h-4 text-emerald-500 border-emerald-500 focus:ring-emerald-500 bg-black/20"
                        />
                        <span className="text-emerald-100">Infertility</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-emerald-200">Address</label>
                  <textarea
                    value={appointmentForm.address}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, address: e.target.value })}
                    className="w-full h-24 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 p-4 text-emerald-100 placeholder:text-emerald-500/50 resize-none"
                    placeholder="Enter full address"
                  />
                </div>

                {/* Illness */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-emerald-200">Illness / Complaints</label>
                  <textarea
                    value={appointmentForm.illness}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, illness: e.target.value })}
                    className="w-full h-24 rounded-lg bg-black/20 border border-emerald-500/20 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 p-4 text-emerald-100 placeholder:text-emerald-500/50 resize-none"
                    placeholder="Describe your symptoms or reason for visit"
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-bold text-lg hover:shadow-lg hover:shadow-emerald-500/40 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Submitting...' : 'Confirm Appointment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}