import React from 'react';
import { MapPin, Phone, Clock, ShieldCheck, Heart } from 'lucide-react';
import { HospitalConfig } from '../types';

interface FooterProps {
  config: HospitalConfig;
  onOpenBooking: () => void;
  onOpenLookup: () => void;
  onOpenPolicy: (type: 'privacy' | 'terms' | 'cancellation') => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  config,
  onOpenBooking,
  onOpenLookup,
  onOpenPolicy,
  onOpenAdmin,
}) => {
  return (
    <footer className="bg-[#1f1610] text-amber-100/90 pt-14 pb-20 md:pb-12 border-t border-[#34241b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-12 border-b border-stone-800">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-stone-950 font-serif font-bold text-xl shadow-xs">
                A
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">ARUNA HOSPITAL</h3>
                <p className="text-xs text-amber-300/80">Healthcare | Tumakuru, Karnataka</p>
              </div>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              Private multi-speciality hospital providing patient-centred care, accessible clinical consultations, and dedicated healthcare for families in Tumakuru.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-amber-300">
              <Clock className="w-3.5 h-3.5" />
              <span>{config.availability}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-stone-800 pb-2">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs text-stone-300">
              <li>
                <a href="#home" className="hover:text-amber-300 transition-colors">Home</a>
              </li>
              <li>
                <a href="#about" className="hover:text-amber-300 transition-colors">About Aruna Hospital</a>
              </li>
              <li>
                <a href="#departments" className="hover:text-amber-300 transition-colors">Medical Departments</a>
              </li>
              <li>
                <a href="#doctors" className="hover:text-amber-300 transition-colors">Doctor Directory</a>
              </li>
              <li>
                <a href="#services" className="hover:text-amber-300 transition-colors">Clinical Services</a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-amber-300 transition-colors">Facilities & Infrastructure</a>
              </li>
              <li>
                <a href="#contact" className="hover:text-amber-300 transition-colors">Location & Contact</a>
              </li>
            </ul>
          </div>

          {/* Appointments & Patient Care */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-stone-800 pb-2">
              Patient Services
            </h4>
            <div className="space-y-3 text-xs">
              <button
                onClick={onOpenBooking}
                className="w-full py-2 px-3 text-left font-semibold text-white bg-amber-600/20 hover:bg-amber-600/30 rounded-lg border border-amber-600/40 transition-colors"
              >
                + Book an Appointment
              </button>
              <button
                onClick={onOpenLookup}
                className="w-full py-2 px-3 text-left font-medium text-stone-300 hover:text-white bg-stone-800/60 rounded-lg transition-colors"
              >
                Track Appointment Status
              </button>
              <button
                onClick={() => onOpenPolicy('cancellation')}
                className="block text-stone-400 hover:text-amber-300 transition-colors"
              >
                Appointment Cancellation Policy
              </button>
              <button
                onClick={() => onOpenPolicy('privacy')}
                className="block text-stone-400 hover:text-amber-300 transition-colors"
              >
                Patient Data Privacy Policy
              </button>
              <button
                onClick={() => onOpenPolicy('terms')}
                className="block text-stone-400 hover:text-amber-300 transition-colors"
              >
                Hospital Terms & Guidelines
              </button>
            </div>
          </div>

          {/* Hospital Address & Contact */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-stone-800 pb-2">
              Hospital Location
            </h4>
            <div className="space-y-3 text-xs text-stone-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Dr. Radhakrishnan Road, S.S. Puram, Tumakuru, Karnataka – 572102, India
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={`tel:${config.phone.replace(/\s+/g, '')}`}
                  className="font-bold text-white hover:text-amber-300 text-sm"
                >
                  {config.phone}
                </a>
              </div>
              <div className="pt-2">
                <a
                  href={config.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-amber-300 hover:underline"
                >
                  Open in Google Maps Directions →
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright & admin entry */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>© {new Date().getFullYear()} Aruna Hospital Tumkur. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <button
              onClick={() => onOpenPolicy('privacy')}
              className="hover:text-amber-200 transition-colors"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              onClick={() => onOpenPolicy('terms')}
              className="hover:text-amber-200 transition-colors"
            >
              Terms
            </button>
            <span>•</span>
            <button
              onClick={() => onOpenPolicy('cancellation')}
              className="hover:text-amber-200 transition-colors"
            >
              Cancellation Policy
            </button>
            <span>•</span>
            <button
              onClick={onOpenAdmin}
              className="text-amber-400 hover:text-amber-300 font-semibold transition-colors"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
