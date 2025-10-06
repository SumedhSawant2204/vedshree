"use client";

import { useState, useEffect } from 'react';
import { Leaf, Activity, Heart, Sparkles, Shield, TrendingUp, Users, Calendar, Package, CreditCard, Bell, UserCheck } from 'lucide-react';

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
              Features
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </a>
            <a href="#erp" className="hover:text-emerald-200 transition-colors relative group">
              ERP Model
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </a>
            <a href="#pricing" className="hover:text-emerald-200 transition-colors relative group">
              Pricing
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </a>
            <a href="#contact" className="hover:text-emerald-200 transition-colors relative group">
              Contact
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-400 group-hover:w-full transition-all duration-300" />
            </a>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/login"
              className="px-5 h-10 rounded-lg border border-emerald-400/30 text-emerald-100 hover:border-emerald-400 hover:bg-emerald-400/10 transition-all text-sm flex items-center"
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
        </nav>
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
              <a
                href="/signup"
                className="group px-8 h-14 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-semibold hover:shadow-2xl hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                Start Your Journey
                <Heart className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </a>
              <a
                href="#erp"
                className="px-8 h-14 rounded-xl border-2 border-emerald-400/40 text-emerald-100 hover:border-emerald-400 hover:bg-emerald-400/10 backdrop-blur-sm transition-all flex items-center gap-2"
              >
                <Activity className="w-5 h-5" />
                Explore Features
              </a>
            </div>

            {/* Floating Elements */}
            <div className="mt-20 relative h-64">
              <div className="absolute top-0 left-1/4 animate-float">
                <div className="bg-emerald-500/20 backdrop-blur-sm rounded-2xl p-4 border border-emerald-400/30">
                  <Leaf className="w-8 h-8 text-emerald-300" />
                </div>
              </div>
              <div className="absolute top-10 right-1/4 animate-float" style={{ animationDelay: '0.5s' }}>
                <div className="bg-teal-500/20 backdrop-blur-sm rounded-2xl p-4 border border-teal-400/30">
                  <Heart className="w-8 h-8 text-teal-300" />
                </div>
              </div>
              <div className="absolute bottom-0 left-1/3 animate-float" style={{ animationDelay: '1s' }}>
                <div className="bg-green-500/20 backdrop-blur-sm rounded-2xl p-4 border border-green-400/30">
                  <Sparkles className="w-8 h-8 text-green-300" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20 md:py-32 relative">
        <div className="text-center mb-16">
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
            {
              icon: UserCheck,
              title: "Staff & Payroll",
              desc: "Manage therapists, vaidyas, and support staff with attendance tracking and integrated payroll.",
              color: "teal"
            },
            {
              icon: TrendingUp,
              title: "Analytics Dashboard",
              desc: "Insights on patient trends, treatment effectiveness, revenue streams, and operational efficiency.",
              color: "green"
            },
          ].map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-900/30 to-teal-900/20 backdrop-blur-sm p-6 hover:border-emerald-400/50 hover:shadow-xl hover:shadow-emerald-500/20 hover:-translate-y-1 transition-all duration-300"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className={`inline-flex p-3 rounded-xl bg-${feature.color}-500/20 border border-${feature.color}-400/30 mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-6 h-6 text-${feature.color}-300`} />
                </div>
                <h3 className="text-xl font-semibold text-emerald-100 mb-2">{feature.title}</h3>
                <p className="text-emerald-200/80 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ERP Model */}
      <section id="erp" className="mx-auto max-w-7xl px-6 py-20 md:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div className="rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-emerald-900/40 to-teal-900/30 backdrop-blur-sm p-8 hover:shadow-2xl hover:shadow-emerald-500/20 transition-all duration-300">
            <div className="inline-flex items-center gap-2 mb-6">
              <Shield className="w-6 h-6 text-emerald-400" />
              <h2 className="text-3xl md:text-4xl font-bold text-emerald-100">Vedshree ERP Model</h2>
            </div>
            <p className="text-emerald-100/90 leading-relaxed mb-6">
              Built specifically for Ayurvedic clinics, our ERP integrates the complete patient journey with operational excellence. From Prakriti assessment to Panchakarma protocols, every module reflects authentic Ayurvedic practice.
            </p>
            <div className="space-y-3 text-sm text-emerald-200/90">
              {[
                "Patients → Prakriti → Visits → Treatments → Follow-ups",
                "Herbal inventory with batch tracking & expiry management",
                "Treatment packages: Panchakarma, Abhyanga, custom protocols",
                "Personalized diet plans & lifestyle recommendations",
                "Comprehensive billing with itemized consultations & treatments",
                "Staff management: Vaidyas, therapists, support team",
                "Smart alerts for stock, payments, and follow-ups"
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 group">
                  <Leaf className="w-4 h-4 text-emerald-400 mt-0.5 group-hover:scale-110 transition-transform" />
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-teal-900/40 to-green-900/30 backdrop-blur-sm p-8 hover:shadow-2xl hover:shadow-teal-500/20 transition-all duration-300">
              <h3 className="text-2xl font-semibold text-emerald-100 mb-6 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-teal-400" />
                Why Ayurvedic Clinics Choose Vedshree
              </h3>
              <div className="space-y-4">
                {[
                  "Purpose-built for Ayurvedic workflows & terminology",
                  "Beautiful, intuitive interface inspired by nature",
                  "Complete audit trail for regulatory compliance",
                  "Secure, modern architecture with cloud reliability",
                  "Mobile-friendly for practitioners on the go",
                  "Customizable for your unique practice style"
                ].map((point, idx) => (
                  <div key={idx} className="flex items-start gap-3 group">
                    <div className="mt-1 h-2 w-2 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 group-hover:scale-150 transition-transform" />
                    <p className="text-emerald-100/90">{point}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <a
                  href="/signup"
                  className="inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 text-emerald-950 font-semibold hover:shadow-lg hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-300"
                >
                  <Heart className="w-5 h-5" />
                  Begin Your Practice Transformation
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-green-900/40 to-emerald-900/30 backdrop-blur-sm p-8 hover:shadow-2xl hover:shadow-green-500/20 transition-all duration-300">
              <h3 className="text-xl font-semibold text-emerald-100 mb-4">Trusted by Practitioners</h3>
              <p className="text-emerald-200/80 text-sm leading-relaxed">
                Join growing clinics using Vedshree to blend ancient wisdom with modern efficiency. Experience the harmony of technology serving tradition.
              </p>
            </div>
          </div>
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

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}