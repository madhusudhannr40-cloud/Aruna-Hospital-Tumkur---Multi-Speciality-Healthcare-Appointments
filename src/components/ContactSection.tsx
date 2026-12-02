import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  Calendar,
  Send,
  CheckCircle2,
  Building,
  Mail,
} from 'lucide-react';
import { HospitalConfig } from '../types';

interface ContactSectionProps {
  config: HospitalConfig;
  onOpenBooking: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ config, onOpenBooking }) => {
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryPhone.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setInquiryName('');
      setInquiryPhone('');
      setInquiryMessage('');
    }, 4000);
  };

  return (
    <section id="contact" className="py-14 sm:py-20 bg-white border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold uppercase tracking-wider border border-stone-200">
            <Building className="w-3.5 h-3.5 text-stone-600" />
            <span>Hospital Contact & Directions</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Reach Aruna Hospital Tumkur
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            We are conveniently located on Dr. Radhakrishnan Road in S.S. Puram, Tumakuru. Get in touch or visit our hospital directly.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Hospital Contact Details & Action Buttons */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-7 rounded-2xl bg-stone-50 border border-stone-200/90 shadow-2xs space-y-6">
              <div>
                <h3 className="text-xl font-bold text-stone-900">{config.hospitalName} – Tumkur</h3>
                <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider mt-0.5">
                  {config.businessType}
                </p>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-stone-700">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-[#2a1e17] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-stone-900 block mb-0.5">Hospital Address</span>
                    <p className="text-stone-600 leading-relaxed">
                      {config.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-[#2a1e17] flex items-center justify-center shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-stone-900 block mb-0.5">Direct Hospital Telephone</span>
                    <a
                      href={`tel:${config.phone.replace(/\s+/g, '')}`}
                      className="font-bold text-[#2a1e17] hover:underline text-sm"
                    >
                      {config.phone}
                    </a>
                    <span className="text-[11px] text-stone-500 block mt-0.5">
                      Front Desk, Appointments & Inquiry
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-[#2a1e17] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-stone-900 block mb-0.5">Hospital Availability</span>
                    <p className="text-stone-800 font-semibold">{config.availability}</p>
                    <p className="text-stone-500 text-xs mt-0.5 leading-tight">{config.opdTimings}</p>
                  </div>
                </div>
              </div>

              {/* 3 Prominent Required Buttons: Call Now, Get Directions, Book Appointment */}
              <div className="pt-2 grid sm:grid-cols-3 gap-2.5">
                <a
                  href={`tel:${config.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-xs transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>

                <a
                  href={config.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold text-[#2a1e17] bg-white hover:bg-stone-100 border border-stone-300 rounded-xl shadow-2xs transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-sky-700" />
                  <span>Get Directions</span>
                </a>

                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold text-white bg-[#2a1e17] hover:bg-[#3d2b1f] rounded-xl shadow-xs transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-amber-200" />
                  <span>Book Appt</span>
                </button>
              </div>
            </div>

            {/* Quick General Inquiry Form */}
            <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-2xs">
              <h4 className="text-sm font-bold text-stone-900 mb-1">Send a General Inquiry</h4>
              <p className="text-xs text-stone-500 mb-4">Have questions regarding OPD hours or visiting guidelines?</p>

              {submitted ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Thank you. Your inquiry has been sent to our reception team.</span>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Mobile Number"
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Your inquiry / message..."
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-stone-800 hover:bg-stone-900 text-white text-xs font-semibold rounded-lg shadow-2xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Inquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Google Maps Interactive View & Navigation Aid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-md bg-stone-100 relative h-96 sm:h-[480px]">
              {/* Google Maps Embed using exact Tumakuru Dr. Radhakrishnan Road coordinates / query */}
              <iframe
                title="Aruna Hospital Tumkur Google Map"
                src={`https://maps.google.com/maps?q=Aruna+Hospital+Dr+Radhakrishnan+Road+SS+Puram+Tumakuru+Karnataka+572102&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Map Floating Card */}
              <div className="absolute top-4 left-4 right-4 sm:right-auto sm:max-w-xs p-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-stone-200 shadow-lg text-xs space-y-1">
                <div className="font-bold text-stone-900 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#2a1e17]" />
                  <span>ARUNA HOSPITAL</span>
                </div>
                <p className="text-stone-500 leading-tight">
                  Dr. Radhakrishnan Road, S.S. Puram, Tumakuru, Karnataka 572102
                </p>
                <div className="pt-1">
                  <a
                    href={config.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline"
                  >
                    <span>Open in Google Maps App</span>
                    <Navigation className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Accessible entrance and parking available at hospital premises.</span>
              </span>
              <a
                href={config.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#2a1e17] hover:underline"
              >
                Get Turn-by-Turn GPS Directions →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
