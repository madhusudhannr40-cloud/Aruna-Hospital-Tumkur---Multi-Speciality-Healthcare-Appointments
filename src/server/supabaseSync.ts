import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Appointment } from '../types';

export interface SupabaseSettings {
  projectId: string;
  projectUrl: string;
  region: string;
  apiKey: string;
  enabled: boolean;
  tableName: string;
}

export const DEFAULT_SUPABASE_SETTINGS: SupabaseSettings = {
  projectId: 'gfyrdhhtbwfkxxkotvsh',
  projectUrl: 'https://gfyrdhhtbwfkxxkotvsh.supabase.co',
  region: 'ap-southeast-1',
  apiKey: process.env.SUPABASE_KEY || 'sb_publishable_R1W0PEPO3Appc5adL9hpTA_v96bwbZU',
  enabled: true,
  tableName: 'appointments',
};

// SQL to create the table in Supabase SQL Editor
export const SUPABASE_SQL_SCHEMA = `-- Run this in your Supabase SQL Editor to create the appointments table:
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patient_name TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  email TEXT,
  department_id TEXT NOT NULL,
  department_name TEXT NOT NULL,
  doctor_id TEXT,
  doctor_name TEXT,
  appointment_date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  reason_for_visit TEXT,
  patient_type TEXT DEFAULT 'New Patient',
  status TEXT DEFAULT 'Pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ,
  admin_notes TEXT
);

-- Enable Row Level Security (optional, or disable if inserting via anon key)
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Allow insert and select policies for web bookings
CREATE POLICY "Allow public inserts" ON appointments FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public selects" ON appointments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow authenticated updates" ON appointments FOR UPDATE TO anon, authenticated USING (true);
`;

let clientInstance: SupabaseClient | null = null;
let currentKey = '';
let currentUrl = '';

export function getSupabaseClient(customSettings?: Partial<SupabaseSettings>): SupabaseClient | null {
  const url = customSettings?.projectUrl || process.env.SUPABASE_URL || DEFAULT_SUPABASE_SETTINGS.projectUrl;
  const key = customSettings?.apiKey || process.env.SUPABASE_KEY || DEFAULT_SUPABASE_SETTINGS.apiKey;

  if (!url || !key) {
    return null;
  }

  if (!clientInstance || currentKey !== key || currentUrl !== url) {
    try {
      clientInstance = createClient(url, key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
      currentKey = key;
      currentUrl = url;
    } catch (err) {
      console.error('[Supabase] Failed to initialize Supabase client:', err);
      return null;
    }
  }

  return clientInstance;
}

// Map Appointment object to Supabase column names
export function mapAppointmentToSupabaseRow(apt: Appointment) {
  return {
    id: apt.id,
    patient_name: apt.patientName,
    age: apt.age,
    gender: apt.gender,
    mobile_number: apt.mobileNumber,
    email: apt.email || null,
    department_id: apt.departmentId,
    department_name: apt.departmentName,
    doctor_id: apt.doctorId || null,
    doctor_name: apt.doctorName || null,
    appointment_date: apt.appointmentDate,
    appointment_time: apt.appointmentTime,
    reason_for_visit: apt.reasonForVisit || null,
    patient_type: apt.patientType,
    status: apt.status,
    created_at: apt.createdAt || new Date().toISOString(),
    admin_notes: apt.adminNotes || null,
  };
}

export async function syncAppointmentToSupabase(apt: Appointment, customSettings?: Partial<SupabaseSettings>) {
  const client = getSupabaseClient(customSettings);
  if (!client) {
    return { success: false, error: 'Supabase client not initialized' };
  }

  const tableName = customSettings?.tableName || DEFAULT_SUPABASE_SETTINGS.tableName;
  const row = mapAppointmentToSupabaseRow(apt);

  try {
    const { data, error } = await client
      .from(tableName)
      .upsert(row, { onConflict: 'id' })
      .select();

    if (error) {
      console.warn('[Supabase Sync Warning]:', error.message);
      return { success: false, error: error.message, details: error };
    }

    console.log(`[Supabase] Appointment ${apt.id} successfully synced to Supabase table "${tableName}".`);
    return { success: true, data };
  } catch (err: any) {
    console.warn('[Supabase Sync Exception]:', err.message);
    return { success: false, error: err.message };
  }
}

export async function updateAppointmentInSupabase(
  id: string,
  updates: Partial<Appointment>,
  customSettings?: Partial<SupabaseSettings>
) {
  const client = getSupabaseClient(customSettings);
  if (!client) {
    return { success: false, error: 'Supabase client not initialized' };
  }

  const tableName = customSettings?.tableName || DEFAULT_SUPABASE_SETTINGS.tableName;
  const updatePayload: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.status) updatePayload.status = updates.status;
  if (updates.adminNotes !== undefined) updatePayload.admin_notes = updates.adminNotes;
  if (updates.appointmentDate) updatePayload.appointment_date = updates.appointmentDate;
  if (updates.appointmentTime) updatePayload.appointment_time = updates.appointmentTime;

  try {
    const { data, error } = await client
      .from(tableName)
      .update(updatePayload)
      .eq('id', id)
      .select();

    if (error) {
      console.warn('[Supabase Update Warning]:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err: any) {
    console.warn('[Supabase Update Exception]:', err.message);
    return { success: false, error: err.message };
  }
}

export async function testSupabaseConnection(customSettings?: Partial<SupabaseSettings>) {
  const client = getSupabaseClient(customSettings);
  if (!client) {
    return {
      connected: false,
      message: 'Supabase client could not be created. Check URL and Key configuration.',
    };
  }

  const tableName = customSettings?.tableName || DEFAULT_SUPABASE_SETTINGS.tableName;

  try {
    // Attempt a light select to test access
    const { data, error, status } = await client
      .from(tableName)
      .select('id')
      .limit(1);

    if (error) {
      return {
        connected: false,
        statusCode: status,
        message: error.message,
        hint:
          error.code === '42P01' || error.message.includes('relation')
            ? `Table "${tableName}" does not exist in your Supabase database yet. Please run the SQL schema in your Supabase SQL Editor.`
            : error.message.includes('JWT') || error.message.includes('Invalid API key')
            ? `The API Key provided is invalid or has expired. Please verify your Supabase 'anon' public key or 'service_role' key in Supabase Dashboard -> Project Settings -> API.`
            : error.message,
      };
    }

    return {
      connected: true,
      statusCode: status,
      message: `Successfully connected to Supabase table "${tableName}"!`,
      data,
    };
  } catch (err: any) {
    return {
      connected: false,
      message: err.message || 'Connection failed with exception.',
    };
  }
}

// Convert Supabase DB row to frontend Appointment format
export function mapSupabaseRowToAppointment(row: any): Appointment {
  return {
    id: row.id,
    patientName: row.patient_name || '',
    age: Number(row.age) || 0,
    gender: (row.gender as any) || 'Other',
    mobileNumber: row.mobile_number || '',
    email: row.email || '',
    departmentId: row.department_id || '',
    departmentName: row.department_name || '',
    doctorId: row.doctor_id || '',
    doctorName: row.doctor_name || '',
    appointmentDate: typeof row.appointment_date === 'string' ? row.appointment_date.split('T')[0] : row.appointment_date,
    appointmentTime: row.appointment_time || '',
    reasonForVisit: row.reason_for_visit || '',
    patientType: row.patient_type === 'Existing Patient' ? 'Existing Patient' : 'New Patient',
    status: row.status || 'Pending',
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || undefined,
    adminNotes: row.admin_notes || '',
  };
}

// Fetch all appointments directly from Supabase
export async function fetchAppointmentsFromSupabase(customSettings?: Partial<SupabaseSettings>) {
  const client = getSupabaseClient(customSettings);
  if (!client) {
    return { success: false, error: 'Supabase client not initialized', appointments: [] };
  }

  const tableName = customSettings?.tableName || DEFAULT_SUPABASE_SETTINGS.tableName;

  try {
    const { data, error } = await client
      .from(tableName)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[Supabase Fetch Error]:', error.message);
      return { success: false, error: error.message, appointments: [] };
    }

    const appointments: Appointment[] = (data || []).map(mapSupabaseRowToAppointment);
    return { success: true, appointments };
  } catch (err: any) {
    console.warn('[Supabase Fetch Exception]:', err.message);
    return { success: false, error: err.message, appointments: [] };
  }
}

// Delete an appointment from Supabase
export async function deleteAppointmentFromSupabase(id: string, customSettings?: Partial<SupabaseSettings>) {
  const client = getSupabaseClient(customSettings);
  if (!client) {
    return { success: false, error: 'Supabase client not initialized' };
  }

  const tableName = customSettings?.tableName || DEFAULT_SUPABASE_SETTINGS.tableName;

  try {
    const { error } = await client
      .from(tableName)
      .delete()
      .eq('id', id);

    if (error) {
      console.warn('[Supabase Delete Error]:', error.message);
      return { success: false, error: error.message };
    }

    console.log(`[Supabase] Appointment ${id} deleted from Supabase table "${tableName}".`);
    return { success: true };
  } catch (err: any) {
    console.warn('[Supabase Delete Exception]:', err.message);
    return { success: false, error: err.message };
  }
}

// Full edit of appointment in Supabase
export async function fullEditAppointmentInSupabase(
  id: string,
  updatedApt: Partial<Appointment>,
  customSettings?: Partial<SupabaseSettings>
) {
  const client = getSupabaseClient(customSettings);
  if (!client) {
    return { success: false, error: 'Supabase client not initialized' };
  }

  const tableName = customSettings?.tableName || DEFAULT_SUPABASE_SETTINGS.tableName;
  const updatePayload: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (updatedApt.patientName) updatePayload.patient_name = updatedApt.patientName;
  if (updatedApt.age !== undefined) updatePayload.age = updatedApt.age;
  if (updatedApt.gender) updatePayload.gender = updatedApt.gender;
  if (updatedApt.mobileNumber) updatePayload.mobile_number = updatedApt.mobileNumber;
  if (updatedApt.email !== undefined) updatePayload.email = updatedApt.email;
  if (updatedApt.departmentId) updatePayload.department_id = updatedApt.departmentId;
  if (updatedApt.departmentName) updatePayload.department_name = updatedApt.departmentName;
  if (updatedApt.doctorId !== undefined) updatePayload.doctor_id = updatedApt.doctorId;
  if (updatedApt.doctorName !== undefined) updatePayload.doctor_name = updatedApt.doctorName;
  if (updatedApt.appointmentDate) updatePayload.appointment_date = updatedApt.appointmentDate;
  if (updatedApt.appointmentTime) updatePayload.appointment_time = updatedApt.appointmentTime;
  if (updatedApt.reasonForVisit !== undefined) updatePayload.reason_for_visit = updatedApt.reasonForVisit;
  if (updatedApt.patientType) updatePayload.patient_type = updatedApt.patientType;
  if (updatedApt.status) updatePayload.status = updatedApt.status;
  if (updatedApt.adminNotes !== undefined) updatePayload.admin_notes = updatedApt.adminNotes;

  try {
    const { data, error } = await client
      .from(tableName)
      .update(updatePayload)
      .eq('id', id)
      .select();

    if (error) {
      console.warn('[Supabase Full Edit Error]:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err: any) {
    console.warn('[Supabase Full Edit Exception]:', err.message);
    return { success: false, error: err.message };
  }
}
