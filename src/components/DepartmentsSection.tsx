import React, { useState } from 'react';
import {
  Stethoscope,
  Scissors,
  Activity,
  Baby,
  HeartPulse,
  Bone,
  ArrowRight,
  Info,
  Calendar,
  X,
  Clock,
  MapPin,
  CheckCircle,
} from 'lucide-react';
import { Department } from '../types';

interface DepartmentsSectionProps {
  departments: Department[];
  onSelectDepartmentForBooking: (deptId: string) => void;
}

export const DepartmentsSection: React.FC<DepartmentsSectionProps> = ({
  departments,
  onSelectDepartmentForBooking,
}) => {
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Stethoscope':
        return Stethoscope;
      case 'Scissors':
        return Scissors;
      case 'Activity':
        return Activity;
      case 'Baby':
        return Baby;
      case 'HeartPulse':
        return HeartPulse;
      case 'Bone':
        return Bone;
      default:
        return Stethoscope;
    }
  };

  return (
    <section id="departments" className="py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold uppercase tracking-wider border border-stone-200">
            <span>Specialised Clinical Care</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
            Medical Departments
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Our multi-speciality clinical teams provide general and specialized outpatient medical care for individuals and families in Tumakuru.
          </p>
        </div>

        {/* 6 Department Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {departments.map((dept) => {
            const Icon = getIcon(dept.iconName);
            return (
              <div
                key={dept.id}
                className="group relative rounded-2xl bg-white border border-stone-200/90 hover:border-amber-900/30 p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 group-hover:bg-[#2a1e17] text-[#2a1e17] group-hover:text-amber-100 flex items-center justify-center transition-colors border border-amber-200/50">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold text-stone-400 group-hover:text-stone-600 uppercase tracking-wider">
                      {dept.code}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-stone-900 mb-2.5 group-hover:text-[#2a1e17] transition-colors">
                    {dept.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal mb-5">
                    {dept.shortDescription}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedDept(dept)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-[#2a1e17] transition-colors py-1"
                  >
                    <Info className="w-3.5 h-3.5 text-stone-400" />
                    <span>View Details</span>
                  </button>

                  <button
                    onClick={() => onSelectDepartmentForBooking(dept.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-[#2a1e17] text-stone-800 hover:text-white text-xs font-semibold transition-all"
                  >
                    <span>Book OPD</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Department Detail Modal */}
      {selectedDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedDept(null)}
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-[#2a1e17] flex items-center justify-center">
                {React.createElement(getIcon(selectedDept.iconName), { className: 'w-6 h-6' })}
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                  Aruna Hospital Speciality
                </span>
                <h3 className="text-xl font-bold text-stone-900">{selectedDept.name}</h3>
              </div>
            </div>

            <p className="text-stone-600 text-sm leading-relaxed mb-5">
              {selectedDept.detailedDescription}
            </p>

            <div className="space-y-3 py-3 border-y border-stone-200 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-800 shrink-0" />
                <span className="font-semibold text-stone-900">OPD Timings:</span>
                <span>{selectedDept.opdSchedule || 'Contact hospital for daily schedule.'}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-800 shrink-0" />
                <span className="font-semibold text-stone-900">Location:</span>
                <span>{selectedDept.consultationRoom || 'Main OPD Wing, Ground Floor'}</span>
              </div>
            </div>

            {selectedDept.commonConditions && selectedDept.commonConditions.length > 0 && (
              <div className="mt-4 mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Common Consultations
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedDept.commonConditions.map((cond, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-stone-700">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{cond}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  const id = selectedDept.id;
                  setSelectedDept(null);
                  onSelectDepartmentForBooking(id);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs sm:text-sm font-bold shadow-sm"
              >
                <Calendar className="w-4 h-4 text-amber-200" />
                <span>Book Consultation for this Department</span>
              </button>
              <button
                onClick={() => setSelectedDept(null)}
                className="py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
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
