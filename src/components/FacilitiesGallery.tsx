import React, { useState } from 'react';
import {
  Accessibility,
  CheckCircle,
  Eye,
  Building,
  Heart,
  Sparkles,
} from 'lucide-react';
import { HOSPITAL_IMAGES } from '../assets';

export const FacilitiesGallery: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string; category: string; description: string } | null>(null);

  const galleryItems = [
    {
      id: 'fac-1',
      title: 'Hospital Main Exterior & Entrance',
      category: 'Hospital Exterior',
      src: HOSPITAL_IMAGES.exterior,
      description: 'Exterior view of Aruna Hospital on Dr. Radhakrishnan Road, S.S. Puram, Tumakuru with paved access and signage.',
    },
    {
      id: 'fac-2',
      title: 'Reception & Patient Admission Counter',
      category: 'Reception',
      src: HOSPITAL_IMAGES.reception,
      description: 'Helpful front desk reception for appointment check-ins, OPD registrations, and patient assistance.',
    },
    {
      id: 'fac-3',
      title: 'Doctor Consultation Chamber',
      category: 'Consultation Rooms',
      src: HOSPITAL_IMAGES.consultation,
      description: 'Well-appointed, private examination chambers equipped for focused clinical consultations.',
    },
    {
      id: 'fac-4',
      title: 'Patient Waiting Lounge & Corridor',
      category: 'Waiting Area',
      src: HOSPITAL_IMAGES.waiting,
      description: 'Clean, sanitized seating space for patients and visiting family members with clear signage and wide corridors.',
    },
  ];

  const categories = ['All', 'Hospital Exterior', 'Reception', 'Consultation Rooms', 'Waiting Area'];

  const filteredItems = activeCategory === 'All'
    ? galleryItems
    : galleryItems.filter((item) => item.category === activeCategory);

  const verifiedFeatures = [
    {
      title: 'Wheelchair-accessible entrance',
      desc: 'Ground-level access with gentle slope ramp for smooth patient transit.',
    },
    {
      title: 'Wheelchair-accessible parking',
      desc: 'Designated drop-off area and parking space near hospital entrance.',
    },
    {
      title: 'Wheelchair-accessible seating',
      desc: 'Spacious waiting arrangements accommodated for wheelchair mobility.',
    },
    {
      title: 'Wheelchair-accessible toilet',
      desc: 'Wide-door sanitized patient restroom equipped with support rails.',
    },
  ];

  return (
    <section id="facilities" className="py-14 sm:py-20 bg-stone-50/70 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/70 text-[#2a1e17] text-xs font-bold uppercase tracking-wider border border-amber-300/50">
            <Building className="w-3.5 h-3.5 text-amber-800" />
            <span>Infrastructure & Comfort</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Hospital Facilities & Environment
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Clean, professional, and accessible healthcare spaces designed for patient recovery and comfort in Tumakuru.
          </p>
        </div>

        {/* Accessibility Features Bar */}
        <div className="mb-10 p-6 rounded-2xl bg-white border border-stone-200 shadow-2xs">
          <div className="flex items-center gap-2 text-stone-900 font-bold text-sm mb-4">
            <div className="p-1.5 rounded-lg bg-amber-100 text-[#2a1e17]">
              <Accessibility className="w-4 h-4" />
            </div>
            <span>Verified Patient Accessibility Features:</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {verifiedFeatures.map((feat, i) => (
              <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50/80 border border-stone-200/80">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-stone-900">{feat.title}</h4>
                  <p className="text-[11px] text-stone-500 leading-tight mt-0.5">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gallery Filter Categories */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeCategory === cat
                  ? 'bg-[#2a1e17] text-white shadow-xs'
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setPreviewImage(item)}
              className="group relative rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-2xs hover:shadow-lg cursor-pointer transition-all duration-300"
            >
              <div className="relative h-64 sm:h-72 overflow-hidden bg-stone-100">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-stone-950/20 group-hover:bg-stone-950/40 transition-colors" />

                <div className="absolute top-3 right-3 p-2 rounded-lg bg-black/40 text-white backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="w-4 h-4" />
                </div>

                <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-stone-950/90 via-stone-950/50 to-transparent text-white">
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block mb-1">
                    {item.category}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold">{item.title}</h3>
                  <p className="text-xs text-stone-200 line-clamp-1 mt-1 font-light">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xs animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-stone-200"
          >
            <div className="relative max-h-[70vh] bg-stone-900">
              <img
                src={previewImage.src}
                alt={previewImage.title}
                className="w-full h-auto max-h-[70vh] object-contain mx-auto"
              />
            </div>
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                  {previewImage.category}
                </span>
                <h3 className="text-lg font-bold text-stone-900">{previewImage.title}</h3>
                <p className="text-xs text-stone-600 mt-1">{previewImage.description}</p>
              </div>
              <button
                onClick={() => setPreviewImage(null)}
                className="px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
