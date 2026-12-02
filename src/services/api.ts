import { Appointment, Department, Doctor, HospitalConfig } from '../types';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('aruna_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  // Config
  async getConfig(): Promise<HospitalConfig> {
    try {
      const res = await fetch(`${API_BASE}/config`);
      if (!res.ok) throw new Error('Failed to fetch hospital config');
      return await res.json();
    } catch (e) {
      console.warn('API error, using cached config:', e);
      const cached = localStorage.getItem('aruna_config');
      if (cached) return JSON.parse(cached);
      throw e;
    }
  },

  async updateConfig(config: Partial<HospitalConfig>): Promise<HospitalConfig> {
    const res = await fetch(`${API_BASE}/config`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update configuration');
    }
    const data = await res.json();
    localStorage.setItem('aruna_config', JSON.stringify(data.config));
    return data.config;
  },

  // Departments
  async getDepartments(): Promise<Department[]> {
    try {
      const res = await fetch(`${API_BASE}/departments`);
      if (!res.ok) throw new Error('Failed to fetch departments');
      const data = await res.json();
      localStorage.setItem('aruna_departments', JSON.stringify(data));
      return data;
    } catch (e) {
      console.warn('API error, using cached departments:', e);
      const cached = localStorage.getItem('aruna_departments');
      if (cached) return JSON.parse(cached);
      return [];
    }
  },

  async updateDepartment(id: string, updates: Partial<Department>): Promise<Department> {
    const res = await fetch(`${API_BASE}/departments/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update department');
    }
    return await res.json();
  },

  // Doctors
  async getDoctors(): Promise<Doctor[]> {
    try {
      const res = await fetch(`${API_BASE}/doctors`);
      if (!res.ok) throw new Error('Failed to fetch doctors');
      const data = await res.json();
      localStorage.setItem('aruna_doctors', JSON.stringify(data));
      return data;
    } catch (e) {
      console.warn('API error, using cached doctors:', e);
      const cached = localStorage.getItem('aruna_doctors');
      if (cached) return JSON.parse(cached);
      return [];
    }
  },

  async createDoctor(doctor: Partial<Doctor>): Promise<Doctor> {
    const res = await fetch(`${API_BASE}/doctors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(doctor),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to add doctor');
    }
    return await res.json();
  },

  async updateDoctor(id: string, updates: Partial<Doctor>): Promise<Doctor> {
    const res = await fetch(`${API_BASE}/doctors/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update doctor');
    }
    return await res.json();
  },

  async deleteDoctor(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/doctors/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    return res.ok;
  },

  // Slots
  async getAvailableSlots(params: { date: string; departmentId?: string; doctorId?: string }): Promise<{ time: string; available: boolean }[]> {
    const query = new URLSearchParams();
    if (params.date) query.set('date', params.date);
    if (params.departmentId) query.set('departmentId', params.departmentId);
    if (params.doctorId) query.set('doctorId', params.doctorId);

    const res = await fetch(`${API_BASE}/slots?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to load slots');
    return await res.json();
  },

  // Appointments
  async bookAppointment(appointmentData: {
    patientName: string;
    age: number;
    gender: string;
    mobileNumber: string;
    email?: string;
    departmentId: string;
    doctorId?: string;
    appointmentDate: string;
    appointmentTime: string;
    reasonForVisit: string;
    patientType: string;
  }): Promise<{ success: boolean; message: string; appointment: Appointment }> {
    const res = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentData),
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || 'Failed to submit appointment request.');
    }
    return result;
  },

  async lookupAppointments(query: string): Promise<Appointment[]> {
    const res = await fetch(`${API_BASE}/appointments/lookup?query=${encodeURIComponent(query)}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'No appointment found with the given details.');
    }
    return data;
  },

  async getAppointments(filters?: { status?: string; date?: string; departmentId?: string; search?: string; source?: string }): Promise<Appointment[]> {
    const query = new URLSearchParams();
    if (filters?.status) query.set('status', filters.status);
    if (filters?.date) query.set('date', filters.date);
    if (filters?.departmentId) query.set('departmentId', filters.departmentId);
    if (filters?.search) query.set('search', filters.search);
    if (filters?.source) query.set('source', filters.source);

    const res = await fetch(`${API_BASE}/appointments?${query.toString()}`, {
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error('Failed to load appointments');
    return await res.json();
  },

  async editAppointment(id: string, updates: Partial<Appointment>): Promise<Appointment> {
    const res = await fetch(`${API_BASE}/appointments/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update appointment');
    return data.appointment;
  },

  async deleteAppointment(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/appointments/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete appointment');
    return data.success;
  },

  async fetchSupabaseAppointments(): Promise<{ success: boolean; appointments: Appointment[]; error?: string }> {
    const res = await fetch(`${API_BASE}/supabase/appointments`, {
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error('Failed to fetch appointments from Supabase');
    return await res.json();
  },

  async updateAppointmentStatus(id: string, updates: {
    status?: string;
    adminNotes?: string;
    appointmentDate?: string;
    appointmentTime?: string;
  }): Promise<Appointment> {
    const res = await fetch(`${API_BASE}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update status');
    return data.appointment;
  },

  // Admin Auth
  async adminLogin(username: string, password: string): Promise<{ token: string; user: any }> {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    localStorage.setItem('aruna_admin_token', data.token);
    return data;
  },

  async verifyAdmin(): Promise<boolean> {
    const token = localStorage.getItem('aruna_admin_token');
    if (!token) return false;
    try {
      const res = await fetch(`${API_BASE}/admin/verify`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  async adminLogout(): Promise<void> {
    try {
      await fetch(`${API_BASE}/admin/logout`, {
        method: 'POST',
        headers: getAuthHeader(),
      });
    } finally {
      localStorage.removeItem('aruna_admin_token');
    }
  },

  async getAdminStats(): Promise<{
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    today: number;
    doctorsCount: number;
    departmentsCount: number;
  }> {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error('Failed to load admin stats');
    return await res.json();
  },

  // Supabase Integration
  async getSupabaseStatus(): Promise<{
    config: {
      projectId: string;
      projectUrl: string;
      region: string;
      tableName: string;
      enabled: boolean;
      keyLength: number;
      isRegionAsKey: boolean;
    };
    connectionTest: {
      connected: boolean;
      statusCode?: number;
      message: string;
      hint?: string;
    };
    sqlSchema: string;
  }> {
    const res = await fetch(`${API_BASE}/supabase/status`);
    if (!res.ok) throw new Error('Failed to fetch Supabase status');
    return await res.json();
  },

  async testSupabase(params: { projectUrl?: string; apiKey?: string; tableName?: string }): Promise<{
    connected: boolean;
    statusCode?: number;
    message: string;
    hint?: string;
  }> {
    const res = await fetch(`${API_BASE}/supabase/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return await res.json();
  },

  async syncAllToSupabase(): Promise<{
    total: number;
    synced: number;
    failed: number;
    sampleErrors: string[];
  }> {
    const res = await fetch(`${API_BASE}/supabase/sync-all`, {
      method: 'POST',
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error('Failed to run full Supabase sync');
    return await res.json();
  },
};
