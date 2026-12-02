import React, { useState } from 'react';
import { Search, X, Calendar, Clock, Phone, AlertCircle, CheckCircle2, User, RefreshCw, FileText } from 'lucide-react';
import { Appointment } from '../types';
import { api } from '../services/api';

interface AppointmentLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
}

export const AppointmentLookupModal: React.FC<AppointmentLookupModalProps> = ({
  isOpen,
  onClose,
  phone,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setError('Please enter your Booking ID (e.g. ARH-2609-XXXX) or registered 10-digit mobile number.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const results = await api.lookupAppointments(query.trim());
      setAppointments(results);
    } catch (err: any) {
      setError(err.message || 'No appointment records found for this query.');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Confirmed
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3" />
            Pending Verification
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 text-stone-700 border border-stone-300">
            Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            Cancelled
          </span>
        );
      case 'Rescheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
            Rescheduled
          </span>
        );
      default:
        return <span className="text-xs">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-stone-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-stone-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Track Appointment Status</h3>
              <p className="text-xs text-stone-400">Aruna Hospital Tumkur</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          <form onSubmit={handleSearch} className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
              Booking ID or Mobile Number:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="e.g. ARH-2609-1001 or 9845012345"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17]"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-1.5 shrink-0"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Check</span>
              </button>
            </div>
            <p className="text-[11px] text-stone-500">
              Enter your appointment reference number or the 10-digit mobile number provided during booking.
            </p>
          </form>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {appointments && appointments.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Found {appointments.length} Appointment Record(s):
              </h4>
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-[#2a1e17]">{apt.id}</span>
                    {getStatusBadge(apt.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-stone-400 block">Patient</span>
                      <span className="font-semibold text-stone-900">{apt.patientName}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Department</span>
                      <span className="font-semibold text-stone-900">{apt.departmentName}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Date & Time</span>
                      <span className="font-bold text-[#2a1e17]">
                        {apt.appointmentDate} at {apt.appointmentTime}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block">Doctor</span>
                      <span className="font-semibold text-stone-800">
                        {apt.doctorName || 'Department OPD Consultant'}
                      </span>
                    </div>
                  </div>

                  {apt.adminNotes && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200/80 text-[11px] text-stone-700">
                      <span className="font-bold text-amber-900">Hospital Note:</span> {apt.adminNotes}
                    </div>
                  )}

                  <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-500 flex items-center justify-between">
                    <span>Requested: {new Date(apt.createdAt).toLocaleDateString()}</span>
                    <a
                      href={`tel:${phone.replace(/\s+/g, '')}`}
                      className="text-[#2a1e17] font-semibold hover:underline flex items-center gap-1"
                    >
                      <Phone className="w-3 h-3" />
                      Contact Hospital
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs">
          <span className="text-stone-500">Need help? Call +91 816 227 6408</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
