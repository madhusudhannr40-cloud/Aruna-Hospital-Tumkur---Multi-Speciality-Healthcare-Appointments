import React from 'react';
import {
  Stethoscope,
  Bed,
  Activity,
  HeartPulse,
  Baby,
  ShieldAlert,
  Calendar,
  Phone,
} from 'lucide-react';

interface ServicesSectionProps {
  onOpenBooking: () => void;
  phone: string;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onOpenBooking, phone }) => {
  const hospitalServices = [
    {
      title: 'Outpatient Consultations (OPD)',
      description: 'Scheduled daily consultations across general and specialist departments for initial diagnosis and regular reviews.',
      icon: Stethoscope,
      hours: 'Mon - Sat: 9:00 AM - 1:30 PM & 4:30 PM - 8:00 PM',
    },
    {
      title: 'Patient Observation & Ward Care',
      description: 'Comfortable, clean observation facilities for short-stay recovery, post-procedure monitoring, and clinical stabilization.',
      icon: Bed,
      hours: '24/7 Inpatient Attention',
    },
    {
      title: 'Orthopaedic & Fracture Care',
      description: 'Evaluation and non-surgical management of traumatic bone injuries, sprains, casting, splinting, and joint assessments.',
      icon: Activity,
      hours: 'OPD Hours & On-call Care',
    },
    {
      title: 'General Surgical Consultations',
      description: 'Pre-operative examinations, minor surgical interventions, clinical evaluations, and post-operative wound dressing.',
      icon: Activity,
      hours: 'Scheduled Consultations',
    },
    {
      title: 'Paediatric & Child Wellness',
      description: 'Specialised care for infants and children including developmental tracking, fever management, and wellness checks.',
      icon: Baby,
      hours: 'Daily Consultation Hours',
    },
    {
      title: 'Women’s Health & Maternity Consultations',
      description: 'Antenatal reviews, maternal health counseling, and gynaecological checkups with compassionate healthcare professionals.',
      icon: HeartPulse,
      hours: 'Scheduled Consultations',
    },
  ];

  return (
    <section id="services" className="py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold uppercase tracking-wider border border-stone-200">
            <span>Healthcare Services</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Comprehensive Clinical Services
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Delivering accessible, verified medical services designed around patient comfort and recovery.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {hospitalServices.map((service, idx) => {
            const Icon = service.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-stone-50/70 border border-stone-200 p-6 flex flex-col justify-between hover:bg-white hover:border-amber-900/30 transition-all duration-200 shadow-2xs hover:shadow-md"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-amber-100 text-[#2a1e17] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-stone-900 mb-2">
                    {service.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal mb-4">
                    {service.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200/70 flex items-center justify-between text-xs">
                  <span className="text-stone-500 font-medium">{service.hours}</span>
                  <button
                    onClick={onOpenBooking}
                    className="text-[#2a1e17] font-bold hover:underline"
                  >
                    Book Appt →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
