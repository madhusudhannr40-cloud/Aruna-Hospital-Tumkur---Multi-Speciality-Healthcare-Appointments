import React from 'react';
import { Building2, HeartHandshake, ShieldCheck, MapPin, Sparkles, Stethoscope, ArrowRight } from 'lucide-react';
import { HospitalConfig } from '../types';
import { HOSPITAL_IMAGES } from '../assets';

interface AboutSectionProps {
  config: HospitalConfig;
  onOpenBooking: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ config, onOpenBooking }) => {
  const pillars = [
    {
      title: 'Patient-Centred Care',
      description: 'Prioritizing patient comfort, clear consultation dialogues, prompt attention, and respectful medical treatment for every individual.',
      icon: HeartHandshake,
    },
    {
      title: 'Multiple Medical Specialties',
      description: 'Integrated multi-speciality disciplines under one roof, facilitating coordinated outpatient evaluation and clinical management.',
      icon: Stethoscope,
    },
    {
      title: 'Professional Healthcare Environment',
      description: 'A calm, sanitary, well-maintained clinical setting designed to reduce patient anxiety and foster clinical precision.',
      icon: ShieldCheck,
    },
    {
      title: 'Modern Hospital Facilities',
      description: 'Dedicated consultation chambers, observation rooms, patient waiting lounges, and wheelchair-accessible infrastructure.',
      icon: Building2,
    },
  ];

  return (
    <section id="about" className="py-14 sm:py-20 bg-stone-50/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/70 border border-amber-300/50 text-[#2a1e17] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>Healthcare Excellence</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            About Aruna Hospital
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Aruna Hospital is a multi-speciality healthcare institution dedicated to providing patient-centred,
            compassionate, and accessible medical services for patients and families across Tumakuru.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Visual Presentation */}
          <div className="lg:col-span-5 relative order-2 lg:order-1">
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-stone-200">
              <img
                src={HOSPITAL_IMAGES.reception}
                alt="Aruna Hospital Reception Desk, Tumakuru"
                className="w-full h-80 sm:h-96 object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-900/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white p-3 rounded-xl bg-stone-900/60 backdrop-blur-xs border border-white/20">
                <p className="text-xs font-medium text-amber-200">Aruna Hospital - Front Desk & Patient Admission</p>
                <p className="text-[11px] text-stone-300">Dr. Radhakrishnan Road, S.S. Puram, Tumakuru</p>
              </div>
            </div>

            {/* Tumakuru location highlight card */}
            <div className="mt-4 p-4 rounded-xl bg-white border border-stone-200/90 shadow-xs flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-[#2a1e17] flex items-center justify-center shrink-0 border border-amber-200">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-stone-900">Convenient Tumakuru Location</p>
                <p className="text-stone-500">Easily accessible on Dr. Radhakrishnan Road, S.S. Puram with parking and accessible entry.</p>
              </div>
            </div>
          </div>

          {/* Pillars & Values */}
          <div className="lg:col-span-7 space-y-6 order-1 lg:order-2">
            <div className="space-y-4">
              <h3 className="text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
                Dedicated to clinical diligence, ethical practice, and patient comfort.
              </h3>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                Located centrally in S.S. Puram, Tumakuru, Aruna Hospital operates with the core objective of delivering
                reliable and attentive medical care. From general outpatient evaluations and preventive family health consultations
                to specialized orthopaedic and surgical assessments, our team maintains high standards of medical hygiene and patient dignity.
              </p>
            </div>

            {/* 4 Core Pillars */}
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {pillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-white border border-stone-200/80 hover:border-amber-900/20 shadow-2xs transition-colors"
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-stone-100 text-[#2a1e17] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-bold text-stone-900">{pillar.title}</h4>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Action */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={onOpenBooking}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
              >
                <span>Consult Our Medical Team</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </button>
              <a
                href="#departments"
                className="text-xs sm:text-sm font-semibold text-stone-600 hover:text-stone-900 px-3 py-2"
              >
                Explore Departments ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
