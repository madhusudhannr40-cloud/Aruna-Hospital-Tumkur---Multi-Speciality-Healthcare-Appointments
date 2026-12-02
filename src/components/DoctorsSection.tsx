import React, { useState } from 'react';
import { Search, UserCheck, Calendar, Clock, Phone, AlertCircle, Sparkles, Building2 } from 'lucide-react';
import { Doctor } from '../types';

interface DoctorsSectionProps {
  doctors: Doctor[];
  phone: string;
  onBookDoctor: (doctorId: string, departmentId: string) => void;
  onOpenGeneralBooking: () => void;
}

export const DoctorsSection: React.FC<DoctorsSectionProps> = ({
  doctors,
  phone,
  onBookDoctor,
  onOpenGeneralBooking,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState('All');

  const specialities = ['All', ...Array.from(new Set(doctors.map((d) => d.departmentName).filter(Boolean)))];

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.qualification.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.departmentName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpec = selectedSpeciality === 'All' || doc.departmentName === selectedSpeciality;
    return matchesSearch && matchesSpec;
  });

  return (
    <section id="doctors" className="py-14 sm:py-20 bg-stone-50/70 border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/70 text-[#2a1e17] text-xs font-bold uppercase tracking-wider border border-amber-300/50">
            <UserCheck className="w-3.5 h-3.5 text-amber-800" />
            <span>Medical Practitioners</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Consulting Doctors & Medical Team
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Consult qualified medical specialists across departments at Aruna Hospital Tumkur.
          </p>
        </div>

        {/* If no doctors are currently in the database, show verified hospital state */}
        {doctors.length === 0 ? (
          <div className="max-w-2xl mx-auto">
            <div className="rounded-2xl bg-white border border-stone-200 p-8 sm:p-10 shadow-sm text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-[#2a1e17] flex items-center justify-center mx-auto border border-amber-200">
                <Building2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-stone-900">
                  Doctor information will be updated by the hospital.
                </h3>
                <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                  In accordance with verified hospital records, detailed doctor profiles, consulting hours, and fees
                  are managed directly by the hospital administration.
                </p>
                <div className="inline-block pt-1 text-xs font-semibold text-amber-900 bg-amber-50 px-3 py-1 rounded-md border border-amber-200">
                  Where information is unavailable: Contact hospital for details.
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={onOpenGeneralBooking}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs sm:text-sm font-bold shadow-xs"
                >
                  <Calendar className="w-4 h-4 text-amber-200" />
                  <span>Book Department Consultation</span>
                </button>

                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs sm:text-sm font-semibold border border-stone-300"
                >
                  <Phone className="w-4 h-4 text-emerald-600" />
                  <span>Call Hospital: +91 816 227 6408</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          /* Doctors Directory when doctors are populated */
          <div className="space-y-6">
            {/* Search and filters */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-stone-200 shadow-2xs">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search doctor or specialty..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17]"
                />
              </div>

              {specialities.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
                  {specialities.map((spec) => (
                    <button
                      key={spec}
                      onClick={() => setSelectedSpeciality(spec)}
                      className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                        selectedSpeciality === spec
                          ? 'bg-[#2a1e17] text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Doctors Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-2xl bg-white border border-stone-200 p-6 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-xl bg-amber-50 text-[#2a1e17] flex items-center justify-center font-bold text-xl border border-amber-200 shrink-0">
                        {doc.photoUrl ? (
                          <img
                            src={doc.photoUrl}
                            alt={doc.name}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          <span>{doc.name.replace('Dr. ', '').charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-stone-900">{doc.name}</h3>
                        <p className="text-xs font-semibold text-amber-900 bg-amber-50 px-2 py-0.5 rounded inline-block mt-0.5">
                          {doc.departmentName}
                        </p>
                        <p className="text-xs text-stone-500 mt-1">{doc.qualification}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 py-3 border-y border-stone-100 text-xs text-stone-600">
                      <div className="flex justify-between">
                        <span className="text-stone-400">Experience:</span>
                        <span className="font-medium text-stone-800">{doc.experience || 'Contact hospital for details.'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Consultation Fee:</span>
                        <span className="font-semibold text-stone-800">{doc.consultationFee || 'Contact hospital for details.'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Available Days:</span>
                        <span className="font-medium text-stone-800">
                          {doc.availableDays && doc.availableDays.length ? doc.availableDays.join(', ') : 'Daily OPD'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-2">
                    <button
                      onClick={() => onBookDoctor(doc.id, doc.departmentId)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs font-bold shadow-xs transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5 text-amber-200" />
                      <span>Book Appointment</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
