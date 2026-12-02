import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { QuickInfoBar } from './components/QuickInfoBar';
import { AboutSection } from './components/AboutSection';
import { DepartmentsSection } from './components/DepartmentsSection';
import { DoctorsSection } from './components/DoctorsSection';
import { ServicesSection } from './components/ServicesSection';
import { FacilitiesGallery } from './components/FacilitiesGallery';
import { PatientReviewsSection } from './components/PatientReviewsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AppointmentWizard } from './components/AppointmentWizard';
import { AppointmentLookupModal } from './components/AppointmentLookupModal';
import { AdminPortal } from './components/AdminPortal';
import { PolicyModals } from './components/PolicyModals';
import { Department, Doctor, HospitalConfig, Appointment } from './types';
import { api } from './services/api';
import { Calendar, Phone, ShieldCheck, MapPin } from 'lucide-react';

const DEFAULT_CONFIG: HospitalConfig = {
  hospitalName: 'Aruna Hospital',
  hospitalTagline: 'Trusted Healthcare. Compassionate Care.',
  hospitalSubtitle: 'Comprehensive healthcare services for you and your family in Tumakuru.',
  businessType: 'Private / General / Multi-speciality Hospital',
  address: 'Dr. Radhakrishnan Road, S.S. Puram, Tumakuru, Karnataka – 572102, India',
  street: 'Dr. Radhakrishnan Road',
  area: 'S.S. Puram',
  city: 'Tumakuru',
  state: 'Karnataka',
  pincode: '572102',
  country: 'India',
  phone: '+91 816 227 6408',
  emergencyPhone: '+91 816 227 6408',
  googleMapsUrl: 'https://maps.app.goo.gl/YY2de5HDUTKKvTnHA',
  googleMapsEmbedQuery: 'Aruna+Hospital+Dr+Radhakrishnan+Road+SS+Puram+Tumakuru',
  availability: '24/7 Hospital Availability',
  opdTimings: 'Mon - Sat: 9:00 AM - 1:30 PM & 4:30 PM - 8:00 PM | Sun: 9:30 AM - 1:00 PM',
  announcement: 'Welcome to Aruna Hospital. For OPD consultation, please book your appointment online or call our hospital desk directly at +91 816 227 6408.',
  showAnnouncement: true,
  socialLinks: {},
};

const DEFAULT_DEPARTMENTS: Department[] = [
  {
    id: 'dept-gen-med',
    name: 'General Health / General Medicine',
    code: 'GENMED',
    iconName: 'Stethoscope',
    shortDescription: 'Comprehensive primary healthcare evaluations, diagnosis of systemic illnesses, and routine medical checkups.',
    detailedDescription: 'Our General Medicine department provides preventive health assessments, outpatient management for acute and chronic conditions, fever investigations, and routine adult medical evaluations.',
    commonConditions: ['Routine Health Checkup', 'Seasonal Fevers & Infections', 'Hypertension & Diabetes Follow-up', 'Digestive & Respiratory Discomfort'],
    opdSchedule: 'Daily: Morning & Evening OPD',
    consultationRoom: 'OPD Consultation Wing - Room 1 & 2',
    contactForDetails: false,
  },
  {
    id: 'dept-gen-surg',
    name: 'General Surgery',
    code: 'GENSURG',
    iconName: 'Scissors',
    shortDescription: 'Surgical evaluations, minor operative care, wound management, and post-operative follow-up consultations.',
    detailedDescription: 'The General Surgery service at Aruna Hospital handles outpatient surgical consultations, dressing and wound assessments, elective surgical reviews, and post-intervention evaluations.',
    commonConditions: ['Surgical Evaluation & Consultation', 'Minor Wound Care & Dressings', 'Post-operative Review', 'Abdominal & Soft Tissue Consultation'],
    opdSchedule: 'Mon - Sat OPD Hours',
    consultationRoom: 'Surgical Consultation - Room 4',
    contactForDetails: false,
  },
  {
    id: 'dept-ortho',
    name: 'Orthopaedics',
    code: 'ORTHO',
    iconName: 'Activity',
    shortDescription: 'Care for bone, joint, fracture, and musculoskeletal conditions with patient-focused clinical attention.',
    detailedDescription: 'Focused outpatient orthopaedic care addressing traumatic injuries, fractures, chronic joint stiffness, back pain, and musculoskeletal discomfort.',
    commonConditions: ['Fracture & Sprain Evaluation', 'Chronic Knee & Back Pain', 'Bone & Joint Assessments', 'Sports & Physical Discomfort'],
    opdSchedule: 'Mon - Sat OPD Hours',
    consultationRoom: 'Orthopaedic OPD - Room 3',
    contactForDetails: false,
  },
  {
    id: 'dept-paed',
    name: 'Paediatrics',
    code: 'PAED',
    iconName: 'Baby',
    shortDescription: 'Child healthcare consultations, growth and wellness assessments, and general paediatric evaluations.',
    detailedDescription: 'Dedicated child health clinic focusing on routine wellness, nutritional guidance, child fever management, and developmental consultations in a calm, family-friendly environment.',
    commonConditions: ['Child Health & Wellness Check', 'Paediatric Fever & Common Ailments', 'Nutritional & Growth Review', 'Immunization Advisory'],
    opdSchedule: 'Daily OPD Hours',
    consultationRoom: 'Paediatric Wing - Room 5',
    contactForDetails: false,
  },
  {
    id: 'dept-gyn-obs',
    name: 'Gynaecology & Obstetrics',
    code: 'GYNOBS',
    iconName: 'HeartPulse',
    shortDescription: 'Women’s healthcare, antenatal checkups, post-natal guidance, and comprehensive clinical consultations.',
    detailedDescription: 'Caring healthcare for women at every stage of life. Providing routine gynaecological evaluations, antenatal wellness visits, maternal care discussions, and health counseling.',
    commonConditions: ['Antenatal & Maternity Consultations', 'Routine Gynaecological Assessments', 'Women’s Preventive Health Checkup', 'Postnatal Wellness Advisory'],
    opdSchedule: 'Mon - Sat OPD Hours',
    consultationRoom: 'Maternal Health Wing - Room 6',
    contactForDetails: false,
  },
  {
    id: 'dept-joint-rep',
    name: 'Joint Replacement / Orthopaedic Care',
    code: 'JOINTO',
    iconName: 'Bone',
    shortDescription: 'Specialized joint evaluation, mobility rehabilitation counseling, and severe arthritis management.',
    detailedDescription: 'Dedicated focus on advanced degenerative joint conditions, hip and knee mobility assessments, pre-procedure counseling, and mobility rehabilitation programs.',
    commonConditions: ['Advanced Knee & Hip Arthritis', 'Mobility & Joint Assessment', 'Rehabilitation Guidance', 'Second Opinion Consultations'],
    opdSchedule: 'Scheduled OPD Days',
    consultationRoom: 'Speciality Consultation Chamber',
    contactForDetails: false,
  },
];

export default function App() {
  const [config, setConfig] = useState<HospitalConfig>(DEFAULT_CONFIG);
  const [departments, setDepartments] = useState<Department[]>(DEFAULT_DEPARTMENTS);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [activeSection, setActiveSection] = useState<string>('home');

  // Modals
  const [bookingOpen, setBookingOpen] = useState<boolean>(false);
  const [preselectedDeptId, setPreselectedDeptId] = useState<string | undefined>(undefined);
  const [preselectedDocId, setPreselectedDocId] = useState<string | undefined>(undefined);
  const [lookupOpen, setLookupOpen] = useState<boolean>(false);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [policyType, setPolicyType] = useState<'privacy' | 'terms' | 'cancellation' | null>(null);

  // Load from API
  useEffect(() => {
    async function loadData() {
      try {
        const [loadedConfig, loadedDepts, loadedDocs] = await Promise.allSettled([
          api.getConfig(),
          api.getDepartments(),
          api.getDoctors(),
        ]);
        if (loadedConfig.status === 'fulfilled' && loadedConfig.value.hospitalName) {
          setConfig(loadedConfig.value);
        }
        if (loadedDepts.status === 'fulfilled' && loadedDepts.value.length > 0) {
          setDepartments(loadedDepts.value);
        }
        if (loadedDocs.status === 'fulfilled') {
          setDoctors(loadedDocs.value);
        }
      } catch (e) {
        console.warn('Initial data load error:', e);
      }
    }
    loadData();
  }, []);

  // Track scroll position for active section
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'departments', 'doctors', 'services', 'facilities', 'contact'];
      const scrollPos = window.scrollY + 120;
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleOpenBooking = (deptId?: string, docId?: string) => {
    setPreselectedDeptId(deptId);
    setPreselectedDocId(docId);
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafaf9] text-stone-800">
      {/* Sticky Responsive Header */}
      <Navbar
        config={config}
        onOpenBooking={() => handleOpenBooking()}
        onOpenLookup={() => setLookupOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        activeSection={activeSection}
      />

      {/* Main Page Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          config={config}
          onOpenBooking={() => handleOpenBooking()}
          onOpenLookup={() => setLookupOpen(true)}
        />

        {/* Quick Information Bar (4 verified cards) */}
        <QuickInfoBar />

        {/* About Section */}
        <AboutSection
          config={config}
          onOpenBooking={() => handleOpenBooking()}
        />

        {/* Departments Section (6 verified specialties) */}
        <DepartmentsSection
          departments={departments}
          onSelectDepartmentForBooking={(deptId) => handleOpenBooking(deptId)}
        />

        {/* Doctors Section (with verified hospital notice) */}
        <DoctorsSection
          doctors={doctors}
          phone={config.phone}
          onBookDoctor={(docId, deptId) => handleOpenBooking(deptId, docId)}
          onOpenGeneralBooking={() => handleOpenBooking()}
        />

        {/* Clinical Services */}
        <ServicesSection
          onOpenBooking={() => handleOpenBooking()}
          phone={config.phone}
        />

        {/* Facilities & Accessibility Gallery */}
        <FacilitiesGallery />

        {/* Mid-page Booking Banner Callout */}
        <section id="appointments" className="py-12 bg-gradient-to-r from-[#2a1e17] to-[#3f2b1f] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center lg:text-left">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Convenient Outpatient Scheduling
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Schedule Your Consultation at Aruna Hospital
                </h3>
                <p className="text-xs sm:text-sm text-amber-100/80 max-w-xl">
                  Choose your preferred department, date, and time slot. Our front desk reviews and confirms your appointment without delay.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => handleOpenBooking()}
                  className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 text-stone-950 text-sm font-bold rounded-xl shadow-md transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-stone-900" />
                  <span>Book Appointment Now</span>
                </button>

                <button
                  onClick={() => setLookupOpen(true)}
                  className="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold rounded-xl border border-white/20 transition-colors"
                >
                  Check Existing Booking Status
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Patient Feedback & Reviews (Strictly compliant) */}
        <PatientReviewsSection
          googleMapsUrl={config.googleMapsUrl}
          phone={config.phone}
        />

        {/* Contact & Map Directions */}
        <ContactSection
          config={config}
          onOpenBooking={() => handleOpenBooking()}
        />
      </main>

      {/* Footer */}
      <Footer
        config={config}
        onOpenBooking={() => handleOpenBooking()}
        onOpenLookup={() => setLookupOpen(true)}
        onOpenPolicy={(type) => setPolicyType(type)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      {/* Multi-Step Appointment Booking Wizard Modal */}
      <AppointmentWizard
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        departments={departments}
        doctors={doctors}
        config={config}
        preselectedDepartmentId={preselectedDeptId}
        preselectedDoctorId={preselectedDocId}
        onAppointmentBooked={(newApt) => {
          console.log('New appointment booked:', newApt.id);
        }}
      />

      {/* Appointment Status Lookup Modal */}
      <AppointmentLookupModal
        isOpen={lookupOpen}
        onClose={() => setLookupOpen(false)}
        phone={config.phone}
      />

      {/* Hospital Admin Portal Modal */}
      <AdminPortal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        config={config}
        departments={departments}
        doctors={doctors}
        onConfigUpdated={(newConfig) => setConfig(newConfig)}
        onDepartmentsUpdated={(newDepts) => setDepartments(newDepts)}
        onDoctorsUpdated={(newDocs) => setDoctors(newDocs)}
      />

      {/* Policy Modals */}
      <PolicyModals
        policyType={policyType}
        onClose={() => setPolicyType(null)}
        phone={config.phone}
      />
    </div>
  );
}
