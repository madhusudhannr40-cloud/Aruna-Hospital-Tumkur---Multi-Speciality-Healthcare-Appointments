import React from 'react';
import { X, Shield, FileText, CalendarX, Phone } from 'lucide-react';

interface PolicyModalsProps {
  policyType: 'privacy' | 'terms' | 'cancellation' | null;
  onClose: () => void;
  phone: string;
}

export const PolicyModals: React.FC<PolicyModalsProps> = ({ policyType, onClose, phone }) => {
  if (!policyType) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-stone-200 relative max-h-[85vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {policyType === 'privacy' && (
          <div className="space-y-4 text-xs sm:text-sm text-stone-700">
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-200">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-[#2a1e17] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900">Patient Privacy Policy</h3>
                <p className="text-xs text-stone-500">Aruna Hospital – Tumkur</p>
              </div>
            </div>

            <p>
              Aruna Hospital is committed to safeguarding the privacy and confidentiality of our patients.
              Information collected through this appointment platform (including patient name, age, contact telephone number,
              and consultation details) is utilized strictly for scheduling, medical verification, and clinical care delivery.
            </p>

            <h4 className="font-bold text-stone-900 pt-1">Key Principles:</h4>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>No commercial sharing or third-party disclosure of patient contact details.</li>
              <li>Patient health information is restricted to authorized medical and administrative personnel.</li>
              <li>Administrative access is strictly password-protected and audit-logged.</li>
              <li>You may request modification of your personal contact records by contacting our hospital reception.</li>
            </ul>

            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-500">
              For any privacy inquiries, please contact our hospital front office at {phone}.
            </div>
          </div>
        )}

        {policyType === 'terms' && (
          <div className="space-y-4 text-xs sm:text-sm text-stone-700">
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-200">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-[#2a1e17] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900">Hospital Guidelines & Terms</h3>
                <p className="text-xs text-stone-500">Aruna Hospital – Tumkur</p>
              </div>
            </div>

            <p>
              By scheduling an outpatient appointment at Aruna Hospital, patients and caregivers agree to standard hospital consultation guidelines:
            </p>

            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>Online booking requests are subject to confirmation by the hospital administration.</li>
              <li>Patients are requested to arrive at the hospital front desk 15 minutes before the allocated time slot.</li>
              <li>Please bring all prior medical records, prescription sheets, and investigative reports.</li>
              <li>Emergency cases and urgent medical requirements are prioritized at the hospital triaging desk.</li>
            </ul>
          </div>
        )}

        {policyType === 'cancellation' && (
          <div className="space-y-4 text-xs sm:text-sm text-stone-700">
            <div className="flex items-center gap-2.5 pb-3 border-b border-stone-200">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-[#2a1e17] flex items-center justify-center">
                <CalendarX className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900">Appointment Cancellation & Rescheduling</h3>
                <p className="text-xs text-stone-500">Aruna Hospital – Tumkur</p>
              </div>
            </div>

            <p>
              We understand that unforeseen circumstances may arise. To facilitate smooth hospital operations and accommodate other patients in need of consultation:
            </p>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 font-medium">
              If you need to modify, reschedule, or cancel your appointment, please contact the hospital desk at least 2 hours in advance.
            </div>

            <h4 className="font-bold text-stone-900 pt-1">How to Cancel or Reschedule:</h4>
            <div className="space-y-2 text-stone-600">
              <div className="flex items-center gap-2 font-medium text-stone-900">
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>Call Hospital Direct: {phone}</span>
              </div>
              <p>State your Booking ID (e.g. ARH-2609-XXXX) or mobile number to our desk coordinator, who will assist you immediately.</p>
            </div>
          </div>
        )}

        <div className="mt-6 pt-3 border-t border-stone-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs font-bold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
