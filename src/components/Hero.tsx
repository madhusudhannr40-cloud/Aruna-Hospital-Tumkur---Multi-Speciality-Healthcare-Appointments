import React from 'react';
import { Calendar, Phone, MapPin, CheckCircle2, Shield, Clock } from 'lucide-react';
import { HospitalConfig } from '../types';
import { HOSPITAL_IMAGES } from '../assets';

interface HeroProps {
  config: HospitalConfig;
  onOpenBooking: () => void;
  onOpenLookup: () => void;
}

export const Hero: React.FC<HeroProps> = ({ config, onOpenBooking, onOpenLookup }) => {
  return (
    <section id="home" className="relative pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20 overflow-hidden bg-gradient-to-b from-stone-100/70 via-stone-50 to-white">
      {/* Subtle architectural background texture */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#2a1e17_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Headline, Copy, Action Buttons & Medical Help Box */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            {/* Top pill badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-200/70 border border-stone-300/80 text-stone-700 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Multi-Speciality Healthcare in Tumakuru</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-900 leading-[1.15]">
                {config.hospitalTagline || 'Trusted Healthcare. Compassionate Care.'}
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-stone-600 font-normal leading-relaxed max-w-2xl">
                {config.hospitalSubtitle || 'Comprehensive healthcare services for you and your family in Tumakuru.'}
              </p>
            </div>

            {/* Verified Location & Status snippet */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs sm:text-sm text-stone-600 pt-1 border-t border-stone-200/80">
              <div className="flex items-center gap-1.5 font-medium">
                <MapPin className="w-4 h-4 text-[#2a1e17]" />
                <span>Dr. Radhakrishnan Road, S.S. Puram, Tumakuru</span>
              </div>
              <div className="hidden sm:inline text-stone-300">•</div>
              <div className="flex items-center gap-1.5 font-medium text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Verified Healthcare Facility</span>
              </div>
            </div>

            {/* Main CTAs */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
              <button
                onClick={onOpenBooking}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-bold text-white bg-[#2a1e17] hover:bg-[#3d2b1f] active:bg-[#1a130e] rounded-xl shadow-md transition-all transform hover:-translate-y-0.5 border border-[#2a1e17]"
              >
                <Calendar className="w-5 h-5 text-amber-200" />
                <span>Book an Appointment</span>
              </button>

              <a
                href={`tel:${config.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-[#2a1e17] bg-white hover:bg-stone-50 border border-stone-300 rounded-xl shadow-xs transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>Call Hospital</span>
              </a>

              <button
                onClick={onOpenLookup}
                className="text-xs sm:text-sm font-semibold text-stone-500 hover:text-stone-900 underline underline-offset-4 px-2 py-1 transition-colors"
              >
                Check Booking Status
              </button>
            </div>

            {/* Verified Medical Assistance Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                  <Shield className="w-4 h-4 text-amber-800" />
                  <span>Need medical assistance?</span>
                </div>
                <p className="text-xs text-stone-600">
                  Contact our reception desk directly for OPD scheduling and patient inquiries.
                </p>
              </div>
              <a
                href={`tel:${config.phone.replace(/\s+/g, '')}`}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-[#2a1e17] hover:bg-[#3d2b1f] rounded-lg shadow-xs"
              >
                <Phone className="w-4 h-4 text-amber-300" />
                <span>+91 816 227 6408</span>
              </a>
            </div>
          </div>

          {/* Right Column: Hospital Image Card with authentic exterior */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-white">
              <img
                src={HOSPITAL_IMAGES.exterior}
                alt="Aruna Hospital Exterior - Dr. Radhakrishnan Road, S.S. Puram, Tumakuru"
                className="w-full h-80 sm:h-96 lg:h-[430px] object-cover hover:scale-102 transition-transform duration-500"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent pointer-events-none" />

              {/* Floating hospital badge overlay */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-white/95 backdrop-blur-md border border-stone-200/90 shadow-lg text-stone-900">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-stone-900">ARUNA HOSPITAL</h2>
                    <p className="text-xs text-stone-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#2a1e17]" />
                      Tumakuru, Karnataka 572102
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300/60">
                      <Clock className="w-3 h-3" />
                      24/7 Availability
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle decorative accent pill in background */}
            <div className="absolute -top-3 -right-3 -z-10 w-24 h-24 rounded-full bg-amber-200/40 blur-2xl" />
            <div className="absolute -bottom-3 -left-3 -z-10 w-32 h-32 rounded-full bg-stone-300/40 blur-2xl" />
          </div>
        </div>
      </div>
    </section>
  );
};
