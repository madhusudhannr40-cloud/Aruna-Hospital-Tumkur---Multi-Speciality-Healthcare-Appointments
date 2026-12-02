export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Rescheduled';

export interface Doctor {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  qualification: string;
  experience: string;
  consultationFee: string;
  availableDays: string[];
  slots: string[];
  bio?: string;
  roomNumber?: string;
  photoUrl?: string;
  isAvailable: boolean;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  iconName: string;
  shortDescription: string;
  detailedDescription: string;
  commonConditions: string[];
  opdSchedule: string;
  consultationRoom: string;
  contactForDetails: boolean;
}

export interface Appointment {
  id: string; // e.g. ARH-2609-1234
  patientName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  mobileNumber: string;
  email?: string;
  departmentId: string;
  departmentName: string;
  doctorId?: string;
  doctorName?: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // e.g. 10:30 AM
  reasonForVisit: string;
  patientType: 'New Patient' | 'Existing Patient';
  status: AppointmentStatus;
  createdAt: string;
  updatedAt?: string;
  adminNotes?: string;
}

export interface HospitalConfig {
  hospitalName: string;
  hospitalTagline: string;
  hospitalSubtitle: string;
  businessType: string;
  address: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  phone: string;
  emergencyPhone: string;
  googleMapsUrl: string;
  googleMapsEmbedQuery: string;
  availability: string;
  opdTimings: string;
  announcement?: string;
  showAnnouncement: boolean;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
  supabaseConfig?: {
    projectId: string;
    projectUrl: string;
    region: string;
    apiKey: string;
    enabled: boolean;
    tableName: string;
  };
}

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'staff';
}
