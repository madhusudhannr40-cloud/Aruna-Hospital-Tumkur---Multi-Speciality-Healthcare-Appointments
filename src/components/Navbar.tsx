import React, { useState } from 'react';
import { Phone, Calendar, Menu, X, ShieldAlert, Search, Clock, MapPin, HeartHandshake } from 'lucide-react';
import { HospitalConfig } from '../types';

interface NavbarProps {
  config: HospitalConfig;
  onOpenBooking: (departmentId?: string) => void;
  onOpenLookup: () => void;
  onOpenAdmin: () => void;
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  config,
  onOpenBooking,
  onOpenLookup,
  onOpenAdmin,
  activeSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Departments', href: '#departments' },
    { label: 'Doctors', href: '#doctors' },
    { label: 'Services', href: '#services' },
    { label: 'Facilities', href: '#facilities' },
    { label: 'Appointments', href: '#appointments' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <>
      {/* Top hospital announcement or emergency strip */}
      {config.showAnnouncement && config.announcement && (
        <div className="bg-[#2a1e17] text-amber-50 text-xs sm:text-sm py-1.5 px-4 border-b border-[#3d2b1f]/50">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-500/30">
                Notice
              </span>
              <span className="truncate">{config.announcement}</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-amber-100/90 ml-auto">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>{config.availability}</span>
              </span>
              <a
                href={`tel:${config.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-1 hover:text-white transition-colors underline decoration-amber-400/50"
              >
                <Phone className="w-3.2 h-3.2 text-amber-400" />
                <span>{config.phone}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo / Brand */}
            <a href="#home" className="flex items-center gap-3.5 group">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2a1e17] to-[#4a3429] flex items-center justify-center text-amber-100 shadow-sm border border-[#5d4133]/40 group-hover:scale-105 transition-transform duration-200">
                <span className="font-serif text-2xl font-bold tracking-tight">A</span>
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-bold tracking-tight text-stone-900 group-hover:text-[#2a1e17] transition-colors">
                    ARUNA HOSPITAL
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60 hidden sm:inline-block">
                    Tumkur
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium">
                  <MapPin className="w-3 h-3 text-[#2a1e17]" />
                  <span className="truncate max-w-[200px] sm:max-w-none">S.S. Puram, Tumakuru</span>
                  <span className="text-stone-300">•</span>
                  <span className="text-sky-700 font-semibold">Multi-Speciality</span>
                </div>
              </div>
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden xl:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.slice(1);
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                      isActive
                        ? 'text-[#2a1e17] bg-stone-100 font-semibold'
                        : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {/* Right CTAs */}
            <div className="hidden md:flex items-center gap-2.5">
              {/* Status Lookup */}
              <button
                onClick={onOpenLookup}
                title="Track your appointment request"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200/70 rounded-lg border border-stone-200 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-stone-500" />
                <span>Track Status</span>
              </button>

              {/* Call Hospital */}
              <a
                href={`tel:${config.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2a1e17] bg-stone-50 hover:bg-stone-100 border border-stone-300/80 rounded-lg transition-colors shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Call Now</span>
              </a>

              {/* Book Appointment Primary */}
              <button
                onClick={() => onOpenBooking()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#2a1e17] hover:bg-[#3d2b1f] active:bg-[#1a130e] rounded-lg shadow-sm border border-[#2a1e17] transition-all hover:shadow"
              >
                <Calendar className="w-3.5 h-3.5 text-amber-200" />
                <span>Book Appointment</span>
              </button>

              {/* Admin Portal Entry */}
              <button
                onClick={onOpenAdmin}
                title="Hospital Administration"
                className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
                aria-label="Admin Portal"
              >
                <ShieldAlert className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Actions: Book CTA + Hamburger */}
            <div className="flex items-center gap-2 xl:hidden">
              <button
                onClick={() => onOpenBooking()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#2a1e17] hover:bg-[#3d2b1f] rounded-lg shadow-xs"
              >
                <Calendar className="w-3.5 h-3.5 text-amber-200" />
                <span className="hidden sm:inline">Book</span> Appt
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg focus:outline-none"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-white border-b border-stone-200 px-4 pt-3 pb-6 shadow-xl animate-in slide-in-from-top duration-200">
            <div className="grid grid-cols-2 gap-1 mb-4">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 text-sm font-medium text-stone-700 hover:text-[#2a1e17] hover:bg-stone-50 rounded-lg"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="space-y-2 pt-3 border-t border-stone-100">
              <a
                href={`tel:${config.phone.replace(/\s+/g, '')}`}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-stone-800 bg-stone-100 rounded-xl border border-stone-200"
              >
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>Call Hospital (+91 816 227 6408)</span>
              </a>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLookup();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-stone-600 bg-stone-50 rounded-xl border border-stone-200"
              >
                <Search className="w-4 h-4 text-stone-400" />
                <span>Track Appointment Status</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-stone-500 hover:text-stone-800"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Hospital Admin Portal</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Bottom Floating Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 p-2.5 flex items-center gap-2 shadow-2xl">
        <a
          href={`tel:${config.phone.replace(/\s+/g, '')}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-3 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl border border-stone-300"
        >
          <Phone className="w-4 h-4 text-emerald-600" />
          <span>Call Hospital</span>
        </a>
        <button
          onClick={() => onOpenBooking()}
          className="flex-2 flex items-center justify-center gap-2 py-3 px-4 bg-[#2a1e17] active:bg-[#1a130e] text-white text-xs font-bold rounded-xl shadow-md"
        >
          <Calendar className="w-4 h-4 text-amber-200" />
          <span>Book Appointment</span>
        </button>
      </div>
    </>
  );
};
