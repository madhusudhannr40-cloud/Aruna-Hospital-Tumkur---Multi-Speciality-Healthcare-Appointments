import React from 'react';
import { Clock, Layers, UserCheck, Heart } from 'lucide-react';

export const QuickInfoBar: React.FC = () => {
  const infoCards = [
    {
      title: '24/7 Hospital Availability',
      description: 'Round-the-clock hospital services, emergency admission support, and patient care in Tumakuru.',
      icon: Clock,
      badge: 'Always Available',
    },
    {
      title: 'Multi-speciality Care',
      description: 'Integrated healthcare spanning General Medicine, Surgery, Orthopaedics, Paediatrics, and Gynaecology.',
      icon: Layers,
      badge: 'Comprehensive',
    },
    {
      title: 'Experienced Medical Professionals',
      description: 'Qualified doctors, visiting specialists, and dedicated nursing staff committed to clinical excellence.',
      icon: UserCheck,
      badge: 'Dedicated Staff',
    },
    {
      title: 'Patient-focused Care',
      description: 'Compassionate assistance, personalized attention, clean environment, and transparent medical guidance.',
      icon: Heart,
      badge: 'Patient First',
    },
  ];

  return (
    <section className="py-8 bg-white border-y border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {infoCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="group relative p-5 sm:p-6 rounded-2xl bg-stone-50 hover:bg-white border border-stone-200 hover:border-amber-900/30 transition-all duration-200 shadow-2xs hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-amber-100/60 text-[#2a1e17] flex items-center justify-center group-hover:bg-[#2a1e17] group-hover:text-amber-100 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-stone-200/60 text-stone-700">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-stone-900 mb-2 group-hover:text-[#2a1e17] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                    {card.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-stone-200/60 flex items-center justify-between text-[11px] text-stone-400 font-medium">
                  <span>Verified Service</span>
                  <span className="text-[#2a1e17] group-hover:underline">Tumakuru, KA</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
