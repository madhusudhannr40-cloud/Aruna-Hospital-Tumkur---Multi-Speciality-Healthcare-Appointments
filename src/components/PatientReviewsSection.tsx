import React from 'react';
import { MessageSquareHeart, Star, MapPin, Heart, ExternalLink } from 'lucide-react';

interface PatientReviewsSectionProps {
  googleMapsUrl: string;
  phone: string;
}

export const PatientReviewsSection: React.FC<PatientReviewsSectionProps> = ({
  googleMapsUrl,
  phone,
}) => {
  return (
    <section className="py-14 sm:py-20 bg-stone-50/60 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/70 text-[#2a1e17] text-xs font-bold uppercase tracking-wider border border-amber-300/50">
            <MessageSquareHeart className="w-3.5 h-3.5 text-amber-800" />
            <span>Patient Experience</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Patient Feedback & Experiences
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
            We value genuine patient feedback to continuously uphold high clinical standards and compassionate care.
          </p>
        </div>

        {/* Clean, authentic verified box as strictly requested */}
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-stone-200 p-8 sm:p-10 shadow-2xs text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-[#2a1e17] flex items-center justify-center mx-auto border border-amber-200">
            <Heart className="w-7 h-7 text-amber-900" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-bold text-stone-900">
              Patient reviews will appear here.
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
              Aruna Hospital values transparent and authentic patient feedback.
              Have you visited our hospital in Tumakuru? You can share your verified experience directly with our administration or on Google Maps.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold border border-stone-300 transition-colors"
            >
              <span>View Location & Feedback on Google</span>
              <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
            </a>

            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs font-bold transition-colors"
            >
              <span>Share Feedback with Hospital Desk</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
