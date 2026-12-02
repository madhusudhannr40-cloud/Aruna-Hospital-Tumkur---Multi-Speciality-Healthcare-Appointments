import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  Mail,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  X,
  Printer,
  Sparkles,
  Building2,
  Stethoscope,
  RefreshCw,
} from 'lucide-react';
import { Department, Doctor, Appointment, HospitalConfig } from '../types';
import { api } from '../services/api';

interface AppointmentWizardProps {
  departments: Department[];
  doctors: Doctor[];
  config: HospitalConfig;
  preselectedDepartmentId?: string;
  preselectedDoctorId?: string;
  isOpen: boolean;
  onClose: () => void;
  onAppointmentBooked?: (appointment: Appointment) => void;
}

export const AppointmentWizard: React.FC<AppointmentWizardProps> = ({
  departments,
  doctors,
  config,
  preselectedDepartmentId,
  preselectedDoctorId,
  isOpen,
  onClose,
  onAppointmentBooked,
}) => {
  // Step tracker: 1 to 6
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');

  // Patient Info Form
  const [patientName, setPatientName] = useState<string>('');
  const [age, setAge] = useState<string>('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [mobileNumber, setMobileNumber] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [reasonForVisit, setReasonForVisit] = useState<string>('');
  const [patientType, setPatientType] = useState<'New Patient' | 'Existing Patient'>('New Patient');

  // Available slots from API
  const [slotsLoading, setSlotsLoading] = useState<boolean>(false);
  const [availableSlots, setAvailableSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Completed Appointment Result
  const [bookedAppointment, setBookedAppointment] = useState<Appointment | null>(null);

  // Sync preselected props when opening
  useEffect(() => {
    if (isOpen) {
      if (preselectedDepartmentId) {
        setSelectedDeptId(preselectedDepartmentId);
      } else if (departments.length > 0 && !selectedDeptId) {
        setSelectedDeptId(departments[0].id);
      }
      if (preselectedDoctorId) {
        setSelectedDoctorId(preselectedDoctorId);
      }

      // Default date: tomorrow or today if early
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const defaultDateStr = tomorrow.toISOString().split('T')[0];
      if (!selectedDate) {
        setSelectedDate(defaultDateStr);
      }
    }
  }, [isOpen, preselectedDepartmentId, preselectedDoctorId, departments]);

  // Load available slots whenever date, department, or doctor changes
  useEffect(() => {
    if (selectedDate && (selectedDeptId || selectedDoctorId)) {
      loadSlots(selectedDate, selectedDeptId, selectedDoctorId);
    }
  }, [selectedDate, selectedDeptId, selectedDoctorId]);

  const loadSlots = async (date: string, deptId: string, docId?: string) => {
    setSlotsLoading(true);
    setErrorMessage('');
    try {
      const slots = await api.getAvailableSlots({
        date,
        departmentId: deptId,
        doctorId: docId || undefined,
      });
      setAvailableSlots(slots);
      // If current selected slot is not available, reset it
      if (selectedTimeSlot) {
        const slotItem = slots.find((s) => s.time === selectedTimeSlot);
        if (!slotItem || !slotItem.available) {
          setSelectedTimeSlot('');
        }
      }
    } catch (err: any) {
      console.error('Error fetching slots:', err);
      // Fallback slots if API network glitch
      setAvailableSlots([
        { time: '09:30 AM', available: true },
        { time: '10:00 AM', available: true },
        { time: '10:30 AM', available: true },
        { time: '11:00 AM', available: true },
        { time: '11:30 AM', available: true },
        { time: '12:00 PM', available: true },
        { time: '04:30 PM', available: true },
        { time: '05:00 PM', available: true },
        { time: '05:30 PM', available: true },
        { time: '06:00 PM', available: true },
        { time: '06:30 PM', available: true },
        { time: '07:00 PM', available: true },
      ]);
    } finally {
      setSlotsLoading(false);
    }
  };

  if (!isOpen) return null;

  // Selected Department and Doctor helper objects
  const activeDept = departments.find((d) => d.id === selectedDeptId);
  const activeDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const deptDoctors = doctors.filter((d) => d.departmentId === selectedDeptId);

  // Minimum date allowed: today
  const todayStr = new Date().toISOString().split('T')[0];
  // Maximum date allowed: 30 days from today
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  // Validation checks for advancing steps
  const handleNext = () => {
    setErrorMessage('');

    if (currentStep === 1) {
      if (!selectedDeptId) {
        setErrorMessage('Please select a healthcare department to proceed.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      // Step 2 is choosing doctor; can be specific doctor or general department consultation
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (!selectedDate) {
        setErrorMessage('Please select an appointment date.');
        return;
      }
      setCurrentStep(4);
    } else if (currentStep === 4) {
      if (!selectedTimeSlot) {
        setErrorMessage('Please choose an available appointment time slot.');
        return;
      }
      setCurrentStep(5);
    }
  };

  const handlePrev = () => {
    setErrorMessage('');
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Strict validation
    if (!patientName.trim()) {
      setErrorMessage('Please enter the patient’s full name.');
      return;
    }
    const parsedAge = parseInt(age, 10);
    if (isNaN(parsedAge) || parsedAge < 0 || parsedAge > 125) {
      setErrorMessage('Please enter a valid age between 0 and 125.');
      return;
    }
    const cleanPhone = mobileNumber.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile contact number.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.bookAppointment({
        patientName: patientName.trim(),
        age: parsedAge,
        gender,
        mobileNumber: mobileNumber.trim(),
        email: email.trim(),
        departmentId: selectedDeptId,
        doctorId: selectedDoctorId || undefined,
        appointmentDate: selectedDate,
        appointmentTime: selectedTimeSlot,
        reasonForVisit: reasonForVisit.trim() || 'General health consultation',
        patientType,
      });

      if (response && response.appointment) {
        setBookedAppointment(response.appointment);
        setCurrentStep(6);
        if (onAppointmentBooked) {
          onAppointmentBooked(response.appointment);
        }
      }
    } catch (err: any) {
      console.error('Booking submission error:', err);
      setErrorMessage(err.message || 'Unable to submit appointment request. Please verify details or contact hospital.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndBookNew = () => {
    setCurrentStep(1);
    setSelectedDeptId(departments[0]?.id || '');
    setSelectedDoctorId('');
    setSelectedTimeSlot('');
    setPatientName('');
    setAge('');
    setMobileNumber('');
    setEmail('');
    setReasonForVisit('');
    setBookedAppointment(null);
    setErrorMessage('');
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto max-h-[95vh] flex flex-col">
        {/* Wizard Header */}
        <div className="bg-gradient-to-r from-[#2a1e17] to-[#422e23] text-amber-50 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/30">
                Aruna Hospital Tumkur
              </span>
              <span className="text-xs text-amber-200/80">• Outpatient Booking</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white mt-1">
              {currentStep === 6 ? 'Appointment Request Submitted' : 'Schedule Hospital Appointment'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-amber-200/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicator (Steps 1 to 5) */}
        {currentStep < 6 && (
          <div className="px-5 py-3 bg-stone-50 border-b border-stone-200 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500 mb-2">
              <span className={currentStep === 1 ? 'text-[#2a1e17] font-bold' : ''}>1. Department</span>
              <span className={currentStep === 2 ? 'text-[#2a1e17] font-bold' : ''}>2. Doctor</span>
              <span className={currentStep === 3 ? 'text-[#2a1e17] font-bold' : ''}>3. Date</span>
              <span className={currentStep === 4 ? 'text-[#2a1e17] font-bold' : ''}>4. Time Slot</span>
              <span className={currentStep === 5 ? 'text-[#2a1e17] font-bold' : ''}>5. Patient Info</span>
            </div>
            <div className="w-full bg-stone-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#2a1e17] h-full transition-all duration-300"
                style={{ width: `${(currentStep / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Error Alert if any */}
        {errorMessage && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Wizard Body (Scrollable) */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {/* STEP 1: CHOOSE DEPARTMENT */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
                  Select Medical Department:
                </h3>
                <span className="text-xs text-stone-500">Step 1 of 5</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {departments.map((dept) => {
                  const isSelected = selectedDeptId === dept.id;
                  return (
                    <div
                      key={dept.id}
                      onClick={() => {
                        setSelectedDeptId(dept.id);
                        setSelectedDoctorId(''); // Reset doctor when department changes
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#2a1e17] bg-amber-50/40 ring-2 ring-[#2a1e17]/20 shadow-xs'
                          : 'border-stone-200 hover:border-stone-300 bg-white hover:bg-stone-50/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-stone-900">{dept.name}</h4>
                          <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
                            {dept.shortDescription}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'border-[#2a1e17] bg-[#2a1e17] text-white'
                              : 'border-stone-300'
                          }`}
                        >
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: CHOOSE DOCTOR */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
                  Choose Consulting Doctor:
                </h3>
                <span className="text-xs text-stone-500">Step 2 of 5</span>
              </div>

              {/* Department indicator */}
              <div className="p-3 rounded-xl bg-stone-100/80 text-xs text-stone-700 flex items-center justify-between">
                <span className="font-semibold">Selected Department:</span>
                <span className="font-bold text-[#2a1e17]">{activeDept?.name}</span>
              </div>

              {/* General Department Consultation Option (Always Available) */}
              <div
                onClick={() => setSelectedDoctorId('')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedDoctorId === ''
                    ? 'border-[#2a1e17] bg-amber-50/40 ring-2 ring-[#2a1e17]/20 shadow-xs'
                    : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 text-[#2a1e17] flex items-center justify-center shrink-0">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-stone-900">
                        Department OPD Consultant (General Roster)
                      </h4>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1">
                      Consult with the duty doctor or available clinical specialist on duty for {activeDept?.name}.
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                      selectedDoctorId === ''
                        ? 'border-[#2a1e17] bg-[#2a1e17] text-white'
                        : 'border-stone-300'
                    }`}
                  >
                    {selectedDoctorId === '' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>
              </div>

              {/* Specific registered doctors if available */}
              {deptDoctors.length > 0 ? (
                <div className="space-y-3 pt-1">
                  <p className="text-xs font-semibold text-stone-600">Available Registered Specialists:</p>
                  {deptDoctors.map((doc) => {
                    const isSelected = selectedDoctorId === doc.id;
                    return (
                      <div
                        key={doc.id}
                        onClick={() => setSelectedDoctorId(doc.id)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#2a1e17] bg-amber-50/40 ring-2 ring-[#2a1e17]/20 shadow-xs'
                            : 'border-stone-200 bg-white hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="w-10 h-10 rounded-lg bg-stone-100 text-[#2a1e17] flex items-center justify-center font-bold text-sm shrink-0">
                            {doc.name.replace('Dr. ', '').charAt(0)}
                          </div>
                          <div className="flex-1 text-xs">
                            <h4 className="font-bold text-stone-900 text-sm">{doc.name}</h4>
                            <p className="text-stone-500">{doc.qualification}</p>
                            <p className="text-stone-400 mt-0.5">
                              Fee: {doc.consultationFee || 'Contact hospital for details.'}
                            </p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-[#2a1e17] bg-[#2a1e17] text-white'
                                : 'border-stone-300'
                            }`}
                          >
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div className="font-bold">Hospital Verified Notice:</div>
                  <p>
                    Doctor information will be updated by the hospital. You may proceed with the general Department OPD consultation.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: CHOOSE DATE */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
                  Select Appointment Date:
                </h3>
                <span className="text-xs text-stone-500">Step 3 of 5</span>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  Preferred Appointment Date (Next 30 Days):
                </label>
                <div className="relative">
                  <CalendarIcon className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    min={todayStr}
                    max={maxDateStr}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-sm font-medium text-stone-800 bg-white"
                  />
                </div>
                <p className="text-[11px] text-stone-500 mt-2">
                  OPD consultations run Monday through Saturday (Sunday morning OPD). Emergency services available 24/7.
                </p>
              </div>

              {/* Quick Date Chips */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-stone-600">Quick Selection:</span>
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3].map((offset) => {
                    const d = new Date();
                    d.setDate(d.getDate() + offset);
                    const dStr = d.toISOString().split('T')[0];
                    const label =
                      offset === 0
                        ? 'Today'
                        : offset === 1
                        ? 'Tomorrow'
                        : d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
                    return (
                      <button
                        key={offset}
                        type="button"
                        onClick={() => setSelectedDate(dStr)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selectedDate === dStr
                            ? 'bg-[#2a1e17] text-white shadow-xs'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: SHOW AVAILABLE TIME SLOTS */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
                    Available OPD Time Slots:
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    For {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <button
                  onClick={() => loadSlots(selectedDate, selectedDeptId, selectedDoctorId)}
                  disabled={slotsLoading}
                  className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
                  title="Refresh slots"
                >
                  <RefreshCw className={`w-4 h-4 ${slotsLoading ? 'animate-spin text-[#2a1e17]' : ''}`} />
                </button>
              </div>

              {slotsLoading ? (
                <div className="py-12 text-center text-xs text-stone-500">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#2a1e17] mb-2" />
                  <span>Checking slot availability...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold text-stone-600 block mb-2">Morning Slots (09:00 AM - 01:00 PM)</span>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {availableSlots
                        .filter((s) => s.time.includes('AM'))
                        .map((slot) => {
                          const isSelected = selectedTimeSlot === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setSelectedTimeSlot(slot.time)}
                              className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                                !slot.available
                                  ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed line-through'
                                  : isSelected
                                  ? 'bg-[#2a1e17] text-white border-[#2a1e17] shadow-xs'
                                  : 'bg-white text-stone-800 border-stone-200 hover:border-amber-900/40 hover:bg-stone-50'
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-stone-600 block mb-2">Evening Slots (04:30 PM - 08:00 PM)</span>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {availableSlots
                        .filter((s) => s.time.includes('PM'))
                        .map((slot) => {
                          const isSelected = selectedTimeSlot === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setSelectedTimeSlot(slot.time)}
                              className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                                !slot.available
                                  ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed line-through'
                                  : isSelected
                                  ? 'bg-[#2a1e17] text-white border-[#2a1e17] shadow-xs'
                                  : 'bg-white text-stone-800 border-stone-200 hover:border-amber-900/40 hover:bg-stone-50'
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-[11px] text-stone-500 flex items-center justify-between">
                    <span>* Time slots are reserved in 30-minute consultation windows.</span>
                    <span className="font-semibold text-stone-700">Conflict Protected</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: PATIENT INFORMATION */}
          {currentStep === 5 && (
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700">
                  Patient Information:
                </h3>
                <span className="text-xs text-stone-500">Step 5 of 5</span>
              </div>

              {/* Consultation Summary Badge */}
              <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-stone-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-amber-900">{activeDept?.name}</span>
                  <span className="text-stone-500"> • {activeDoctor?.name || 'Department OPD Consultant'}</span>
                </div>
                <div className="font-semibold text-stone-700">
                  {selectedDate} at {selectedTimeSlot}
                </div>
              </div>

              {/* Full Name & Age */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Patient Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="125"
                    placeholder="e.g. 42"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Gender & Patient Type */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Patient Category
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPatientType('New Patient')}
                      className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                        patientType === 'New Patient'
                          ? 'bg-[#2a1e17] text-white border-[#2a1e17]'
                          : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                      }`}
                    >
                      New Patient
                    </button>
                    <button
                      type="button"
                      onClick={() => setPatientType('Existing Patient')}
                      className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                        patientType === 'Existing Patient'
                          ? 'bg-[#2a1e17] text-white border-[#2a1e17]'
                          : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                      }`}
                    >
                      Existing Patient
                    </button>
                  </div>
                </div>
              </div>

              {/* Contact: Mobile & Email */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-stone-500">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="98450 12345"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="patient@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Reason for Visit */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Reason for Visit / Primary Symptoms
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Routine consultation, knee pain review, fever assessment..."
                  value={reasonForVisit}
                  onChange={(e) => setReasonForVisit(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm"
                />
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-[11px] text-stone-500">
                🔒 Patient privacy protection: Your contact and consultation details are kept confidential and used exclusively for your hospital appointment.
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                      <span>Submitting Appointment Request...</span>
                    </>
                  ) : (
                    <>
                      <CalendarIcon className="w-4 h-4 text-amber-200" />
                      <span>Submit Appointment Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 6: BOOKING CONFIRMATION & SLIP */}
          {currentStep === 6 && bookedAppointment && (
            <div className="space-y-6">
              {/* Status Header */}
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-amber-100 text-[#2a1e17] flex items-center justify-center mx-auto border-2 border-amber-300 shadow-sm">
                  <CheckCircle2 className="w-8 h-8 text-amber-900" />
                </div>
                <h3 className="text-xl font-extrabold text-stone-900">
                  Appointment Request Submitted
                </h3>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300/80">
                  <span className="w-2 h-2 rounded-full bg-amber-600 animate-ping" />
                  <span>Status: Pending Hospital Confirmation</span>
                </div>
                <p className="text-xs text-stone-500 max-w-md mx-auto pt-1">
                  Your appointment request has been logged in Aruna Hospital's administrative system.
                  The hospital front desk will confirm your appointment shortly.
                </p>
              </div>

              {/* Printable Appointment Slip Card */}
              <div
                id="printable-appointment-slip"
                className="rounded-2xl border-2 border-dashed border-stone-300 p-5 sm:p-6 bg-stone-50/80 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                  <div>
                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                      Unique Booking ID
                    </span>
                    <p className="text-base sm:text-lg font-mono font-bold text-[#2a1e17]">
                      {bookedAppointment.id}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                      Hospital
                    </span>
                    <p className="text-xs font-bold text-stone-900">Aruna Hospital – Tumkur</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                  <div>
                    <span className="text-stone-400 block font-medium">Patient Name</span>
                    <span className="font-bold text-stone-900 text-sm">{bookedAppointment.patientName}</span>
                    <span className="text-stone-500 block text-[11px]">
                      {bookedAppointment.age} Yrs • {bookedAppointment.gender}
                    </span>
                  </div>

                  <div>
                    <span className="text-stone-400 block font-medium">Contact Number</span>
                    <span className="font-bold text-stone-900">{bookedAppointment.mobileNumber}</span>
                  </div>

                  <div>
                    <span className="text-stone-400 block font-medium">Department</span>
                    <span className="font-bold text-stone-900">{bookedAppointment.departmentName}</span>
                  </div>

                  <div>
                    <span className="text-stone-400 block font-medium">Consulting Doctor</span>
                    <span className="font-bold text-stone-900">
                      {bookedAppointment.doctorName || 'Department OPD Consultant'}
                    </span>
                  </div>

                  <div>
                    <span className="text-stone-400 block font-medium">Appointment Date</span>
                    <span className="font-bold text-[#2a1e17]">{bookedAppointment.appointmentDate}</span>
                  </div>

                  <div>
                    <span className="text-stone-400 block font-medium">Appointment Time</span>
                    <span className="font-bold text-[#2a1e17]">{bookedAppointment.appointmentTime}</span>
                  </div>
                </div>

                {bookedAppointment.reasonForVisit && (
                  <div className="pt-2 border-t border-stone-200 text-xs">
                    <span className="text-stone-400 block font-medium">Reason for Visit</span>
                    <span className="text-stone-700">{bookedAppointment.reasonForVisit}</span>
                  </div>
                )}
              </div>

              {/* Hospital Contact Notice Box */}
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <p className="font-bold">Important Patient Notice:</p>
                <p>
                  Please contact the hospital if you need to modify or cancel your appointment.
                  Please arrive 15 minutes before your scheduled appointment time with any previous medical records or reports.
                </p>
                <div className="pt-1 font-semibold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-800" />
                  <span>Hospital Desk: +91 816 227 6408</span>
                </div>
              </div>

              {/* Actions: Print & Book Another */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold shadow-2xs"
                >
                  <Printer className="w-4 h-4 text-stone-500" />
                  <span>Print Slip</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetAndBookNew}
                    className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
                  >
                    Book Another
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs font-bold shadow-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Navigation (Steps 1 to 4) */}
        {currentStep < 5 && (
          <div className="bg-stone-50 p-4 border-t border-stone-200 flex items-center justify-between shrink-0">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-300 rounded-xl"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#2a1e17] hover:bg-[#3d2b1f] rounded-xl shadow-xs"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-200" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
