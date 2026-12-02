import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { Appointment } from './src/types';
import {
  syncAppointmentToSupabase,
  updateAppointmentInSupabase,
  testSupabaseConnection,
  fetchAppointmentsFromSupabase,
  deleteAppointmentFromSupabase,
  fullEditAppointmentInSupabase,
  DEFAULT_SUPABASE_SETTINGS,
  SUPABASE_SQL_SCHEMA,
} from './src/server/supabaseSync';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DB_FILE = path.join(__dirname, 'data', 'hospital_db.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

// Helpers for reading/writing DB
function readDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (parsed.config && !parsed.config.supabaseConfig) {
        parsed.config.supabaseConfig = { ...DEFAULT_SUPABASE_SETTINGS };
      }
      return parsed;
    }
  } catch (err) {
    console.error('Error reading DB:', err);
  }
  return {
    config: {
      supabaseConfig: { ...DEFAULT_SUPABASE_SETTINGS },
    },
    departments: [],
    doctors: [],
    timeSlots: [],
    appointments: [],
  };
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing DB:', err);
  }
}

// Simple token system for admin session
const ACTIVE_TOKENS = new Set<string>();
const ADMIN_CREDENTIALS = {
  username: 'admin',
  // Password: aruna@tumkur2026
  passwordHash: crypto.createHash('sha256').update('aruna@tumkur2026').digest('hex'),
};

function requireAdmin(req: Request, res: Response, next: () => void) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Admin authentication required.' });
  }
  const token = authHeader.split(' ')[1];
  if (!ACTIVE_TOKENS.has(token)) {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. HOSPITAL CONFIG API
  app.get('/api/config', (req, res) => {
    const db = readDb();
    res.json(db.config || {});
  });

  app.put('/api/config', requireAdmin, (req, res) => {
    const db = readDb();
    db.config = { ...db.config, ...req.body };
    writeDb(db);
    res.json({ success: true, config: db.config });
  });

  // 2. DEPARTMENTS API
  app.get('/api/departments', (req, res) => {
    const db = readDb();
    res.json(db.departments || []);
  });

  app.post('/api/departments', requireAdmin, (req, res) => {
    const { name, shortDescription, detailedDescription, iconName, opdSchedule, consultationRoom } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Department name is required.' });
    }
    const db = readDb();
    const newDept = {
      id: `dept-${Date.now().toString(36)}`,
      name,
      code: name.toUpperCase().slice(0, 6).replace(/[^A-Z]/g, ''),
      iconName: iconName || 'Activity',
      shortDescription: shortDescription || 'Department outpatient consultation.',
      detailedDescription: detailedDescription || 'Consultation and clinical care.',
      commonConditions: req.body.commonConditions || ['Consultation', 'Follow-up'],
      opdSchedule: opdSchedule || 'OPD Hours',
      consultationRoom: consultationRoom || 'Consultation Room',
      contactForDetails: false,
    };
    db.departments.push(newDept);
    writeDb(db);
    res.status(201).json(newDept);
  });

  app.put('/api/departments/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const index = db.departments.findIndex((d: any) => d.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Department not found.' });
    }
    db.departments[index] = { ...db.departments[index], ...req.body };
    writeDb(db);
    res.json(db.departments[index]);
  });

  // 3. DOCTORS API
  app.get('/api/doctors', (req, res) => {
    const db = readDb();
    res.json(db.doctors || []);
  });

  app.post('/api/doctors', requireAdmin, (req, res) => {
    const { name, departmentId, qualification, experience, consultationFee, availableDays, slots, roomNumber } = req.body;
    if (!name || !departmentId) {
      return res.status(400).json({ error: 'Doctor name and department are required.' });
    }
    const db = readDb();
    const dept = db.departments.find((d: any) => d.id === departmentId);
    const newDoctor = {
      id: `doc-${Date.now().toString(36)}`,
      name: name.startsWith('Dr.') ? name : `Dr. ${name}`,
      departmentId,
      departmentName: dept ? dept.name : 'General',
      qualification: qualification || 'MBBS',
      experience: experience || 'Contact hospital for details.',
      consultationFee: consultationFee || 'Contact hospital for details.',
      availableDays: availableDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      slots: slots && slots.length ? slots : db.timeSlots,
      roomNumber: roomNumber || 'OPD Wing',
      isAvailable: true,
    };
    db.doctors.push(newDoctor);
    writeDb(db);
    res.status(201).json(newDoctor);
  });

  app.put('/api/doctors/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const index = db.doctors.findIndex((d: any) => d.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }
    db.doctors[index] = { ...db.doctors[index], ...req.body };
    writeDb(db);
    res.json(db.doctors[index]);
  });

  app.delete('/api/doctors/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.doctors = db.doctors.filter((d: any) => d.id !== id);
    writeDb(db);
    res.json({ success: true });
  });

  // 4. TIME SLOTS & AVAILABILITY (Slot conflict prevention)
  app.get('/api/slots', (req, res) => {
    const { date, departmentId, doctorId } = req.query as { date?: string; departmentId?: string; doctorId?: string };
    const db = readDb();
    const allSlots: string[] = db.timeSlots || [];

    if (!date) {
      return res.json(allSlots.map((time) => ({ time, available: true })));
    }

    // Filter appointments for the same date that are NOT cancelled
    const bookedAppointments = (db.appointments || []).filter((apt: any) => {
      if (apt.status === 'Cancelled') return false;
      if (apt.appointmentDate !== date) return false;
      if (doctorId && apt.doctorId) {
        return apt.doctorId === doctorId;
      }
      if (departmentId) {
        return apt.departmentId === departmentId;
      }
      return true;
    });

    const bookedTimes = new Set(bookedAppointments.map((a: any) => a.appointmentTime));

    const slotStatus = allSlots.map((time) => ({
      time,
      available: !bookedTimes.has(time),
      bookedCount: bookedTimes.has(time) ? 1 : 0,
    }));

    res.json(slotStatus);
  });

  // 5. APPOINTMENTS API
  app.get('/api/appointments', async (req, res) => {
    const { status, date, departmentId, search, source } = req.query as Record<string, string>;
    const db = readDb();
    let list: any[] = db.appointments || [];

    const supabaseSettings = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;

    // Pull from Supabase if requested or if sync is active
    if (source === 'supabase' || source === 'all' || source === 'live') {
      try {
        const supaResult = await fetchAppointmentsFromSupabase(supabaseSettings);
        if (supaResult.success && supaResult.appointments.length > 0) {
          if (source === 'supabase') {
            list = supaResult.appointments;
          } else {
            // Merge Supabase with local: Supabase appointments take precedence, union by id
            const supaMap = new Map(supaResult.appointments.map((a: any) => [a.id, a]));
            const localOnly = list.filter((a: any) => !supaMap.has(a.id));
            list = [...supaResult.appointments, ...localOnly];
            db.appointments = list;
            writeDb(db);
          }
        }
      } catch (err) {
        console.warn('[Supabase live fetch error]:', err);
      }
    }

    if (status && status !== 'All') {
      list = list.filter((a: any) => a.status === status);
    }
    if (date) {
      list = list.filter((a: any) => a.appointmentDate === date);
    }
    if (departmentId && departmentId !== 'All') {
      list = list.filter((a: any) => a.departmentId === departmentId);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (a: any) =>
          a.id.toLowerCase().includes(q) ||
          a.patientName.toLowerCase().includes(q) ||
          a.mobileNumber.toLowerCase().includes(q) ||
          (a.email && a.email.toLowerCase().includes(q))
      );
    }

    // Sort newest first
    list.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(list);
  });

  // Lookup appointment by ID or Phone (Public / Patient view)
  app.get('/api/appointments/lookup', (req, res) => {
    const { query } = req.query as { query?: string };
    if (!query) {
      return res.status(400).json({ error: 'Please provide Booking ID or Mobile Number.' });
    }
    const cleanQuery = query.trim().toLowerCase();
    const db = readDb();
    const results = (db.appointments || []).filter(
      (a: any) =>
        a.id.toLowerCase() === cleanQuery ||
        a.mobileNumber.replace(/\D/g, '').includes(cleanQuery.replace(/\D/g, ''))
    );

    if (results.length === 0) {
      return res.status(404).json({ error: 'No matching appointments found. Please check details or contact the hospital.' });
    }
    res.json(results);
  });

  // Create new appointment (Strict server-side validation & slot conflict prevention)
  app.post('/api/appointments', (req, res) => {
    const {
      patientName,
      age,
      gender,
      mobileNumber,
      email,
      departmentId,
      doctorId,
      appointmentDate,
      appointmentTime,
      reasonForVisit,
      patientType,
    } = req.body;

    // Required fields check
    if (!patientName || !age || !gender || !mobileNumber || !departmentId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({
        error: 'Please fill in all mandatory fields: Name, Age, Gender, Mobile Number, Department, Date, and Time.',
      });
    }

    // Validate phone number
    const cleanPhone = mobileNumber.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    }

    // Date validation
    const targetDate = new Date(appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (targetDate < today) {
      return res.status(400).json({ error: 'Appointment date cannot be in the past.' });
    }

    const db = readDb();

    // Check slot conflict
    const slotConflict = (db.appointments || []).find((a: any) => {
      if (a.status === 'Cancelled') return false;
      if (a.appointmentDate !== appointmentDate || a.appointmentTime !== appointmentTime) return false;
      if (doctorId && a.doctorId) {
        return a.doctorId === doctorId;
      }
      return a.departmentId === departmentId;
    });

    if (slotConflict) {
      return res.status(409).json({
        error: 'The selected time slot has just been reserved. Please select another convenient time slot.',
      });
    }

    // Check duplicate booking by same mobile number on same day/department
    const duplicate = (db.appointments || []).find((a: any) => {
      if (a.status === 'Cancelled') return false;
      return (
        a.mobileNumber.replace(/\D/g, '') === cleanPhone &&
        a.appointmentDate === appointmentDate &&
        a.departmentId === departmentId
      );
    });

    if (duplicate) {
      return res.status(400).json({
        error: `An appointment request already exists for this mobile number on ${appointmentDate} for this department (Booking ID: ${duplicate.id}). Please check status or call the hospital.`,
      });
    }

    // Lookup department and doctor details
    const dept = db.departments.find((d: any) => d.id === departmentId);
    const doc = db.doctors.find((d: any) => d.id === doctorId);

    // Generate unique Booking ID
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const dateCode = appointmentDate.replace(/-/g, '').slice(2, 6); // YYMM
    const bookingId = `ARH-${dateCode}-${randomHex}`;

    const newAppointment: Appointment = {
      id: bookingId,
      patientName: patientName.trim(),
      age: Number(age),
      gender: gender as any,
      mobileNumber: mobileNumber.trim(),
      email: (email || '').trim(),
      departmentId,
      departmentName: dept ? dept.name : 'General Healthcare',
      doctorId: doc ? doc.id : '',
      doctorName: doc ? doc.name : 'Department OPD Consultant',
      appointmentDate,
      appointmentTime,
      reasonForVisit: (reasonForVisit || 'General health consultation').trim(),
      patientType: patientType === 'Existing Patient' ? 'Existing Patient' : 'New Patient',
      status: 'Pending', // Verified requirement: "Do not present an appointment as confirmed until the hospital's backend/admin system confirms it."
      createdAt: new Date().toISOString(),
      adminNotes: '',
    };

    db.appointments.unshift(newAppointment);
    writeDb(db);

    // Automatically sync appointment to Supabase database (as requested)
    const supabaseSettings = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;
    syncAppointmentToSupabase(newAppointment, supabaseSettings).then((syncResult) => {
      if (syncResult.success) {
        console.log(`[Supabase] Auto-sync succeeded for booking: ${newAppointment.id}`);
      } else {
        console.warn(`[Supabase] Auto-sync note for booking ${newAppointment.id}:`, syncResult.error);
      }
    }).catch((err) => {
      console.warn(`[Supabase] Sync catch handler:`, err);
    });

    res.status(201).json({
      success: true,
      message: 'Appointment request submitted successfully. Pending hospital verification.',
      appointment: newAppointment,
      supabaseSync: {
        targetProject: supabaseSettings.projectId,
        targetRegion: supabaseSettings.region,
      },
    });
  });

  // Admin: Update appointment status (Confirm, Reschedule, Cancel, Complete)
  app.patch('/api/appointments/:id/status', requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status, adminNotes, appointmentDate, appointmentTime } = req.body;

    const db = readDb();
    const index = db.appointments.findIndex((a: any) => a.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    if (status) {
      db.appointments[index].status = status;
    }
    if (adminNotes !== undefined) {
      db.appointments[index].adminNotes = adminNotes;
    }
    if (appointmentDate) {
      db.appointments[index].appointmentDate = appointmentDate;
    }
    if (appointmentTime) {
      db.appointments[index].appointmentTime = appointmentTime;
    }
    db.appointments[index].updatedAt = new Date().toISOString();

    writeDb(db);

    // Sync status update to Supabase
    const supabaseSettings = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;
    updateAppointmentInSupabase(id, req.body, supabaseSettings).catch((err) => {
      console.warn(`[Supabase] Update sync catch:`, err);
    });

    res.json({ success: true, appointment: db.appointments[index] });
  });

  // Admin: Full Edit of appointment (patient details, schedule, notes)
  app.put('/api/appointments/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const index = db.appointments.findIndex((a: any) => a.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    const updatedApt = {
      ...db.appointments[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    db.appointments[index] = updatedApt;
    writeDb(db);

    // Sync full edit to Supabase
    const supabaseSettings = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;
    fullEditAppointmentInSupabase(id, req.body, supabaseSettings).catch((err) => {
      console.warn(`[Supabase Full Edit sync catch]:`, err);
    });

    res.json({ success: true, appointment: updatedApt });
  });

  // Admin: Delete appointment from database and Supabase
  app.delete('/api/appointments/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const beforeCount = db.appointments.length;
    db.appointments = db.appointments.filter((a: any) => a.id !== id);
    writeDb(db);

    // Delete in Supabase
    const supabaseSettings = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;
    deleteAppointmentFromSupabase(id, supabaseSettings).catch((err) => {
      console.warn(`[Supabase Delete sync catch]:`, err);
    });

    res.json({ success: true, deleted: beforeCount !== db.appointments.length });
  });

  // 6. SUPABASE INTEGRATION API
  app.get('/api/supabase/appointments', requireAdmin, async (req, res) => {
    const db = readDb();
    const supabaseSettings = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;
    const result = await fetchAppointmentsFromSupabase(supabaseSettings);
    res.json(result);
  });

  app.get('/api/supabase/status', async (req, res) => {
    const db = readDb();
    const cfg = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;
    const testResult = await testSupabaseConnection(cfg);
    res.json({
      config: {
        projectId: cfg.projectId,
        projectUrl: cfg.projectUrl,
        region: cfg.region,
        tableName: cfg.tableName,
        enabled: cfg.enabled !== false,
        keyLength: cfg.apiKey ? cfg.apiKey.length : 0,
        isRegionAsKey: cfg.apiKey === 'ap-southeast-1',
      },
      connectionTest: testResult,
      sqlSchema: SUPABASE_SQL_SCHEMA,
    });
  });

  app.post('/api/supabase/test', async (req, res) => {
    const { projectUrl, apiKey, tableName } = req.body;
    const result = await testSupabaseConnection({ projectUrl, apiKey, tableName });
    res.json(result);
  });

  app.post('/api/supabase/sync-all', requireAdmin, async (req, res) => {
    const db = readDb();
    const cfg = db.config?.supabaseConfig || DEFAULT_SUPABASE_SETTINGS;
    const appointments = db.appointments || [];
    let synced = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const apt of appointments) {
      const result = await syncAppointmentToSupabase(apt, cfg);
      if (result.success) {
        synced++;
      } else {
        failed++;
        if (errors.length < 3 && result.error) errors.push(result.error);
      }
    }

    res.json({
      total: appointments.length,
      synced,
      failed,
      sampleErrors: errors,
    });
  });

  // 6. ADMIN AUTH & STATS API
  app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required.' });
    }

    const inputHash = crypto.createHash('sha256').update(password).digest('hex');
    if (username === ADMIN_CREDENTIALS.username && inputHash === ADMIN_CREDENTIALS.passwordHash) {
      const token = crypto.randomBytes(32).toString('hex');
      ACTIVE_TOKENS.add(token);
      return res.json({
        success: true,
        token,
        user: {
          username: 'admin',
          name: 'Hospital Administrator',
          role: 'admin',
          hospital: 'Aruna Hospital Tumkur',
        },
      });
    }

    res.status(401).json({ error: 'Invalid administrator credentials. Please check and try again.' });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      ACTIVE_TOKENS.delete(token);
    }
    res.json({ success: true });
  });

  app.get('/api/admin/verify', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ authenticated: false });
    }
    const token = authHeader.split(' ')[1];
    if (ACTIVE_TOKENS.has(token)) {
      return res.json({ authenticated: true });
    }
    res.status(401).json({ authenticated: false });
  });

  app.get('/api/admin/stats', requireAdmin, (req, res) => {
    const db = readDb();
    const apts = db.appointments || [];
    const today = new Date().toISOString().split('T')[0];

    const stats = {
      total: apts.length,
      pending: apts.filter((a: any) => a.status === 'Pending').length,
      confirmed: apts.filter((a: any) => a.status === 'Confirmed').length,
      completed: apts.filter((a: any) => a.status === 'Completed').length,
      cancelled: apts.filter((a: any) => a.status === 'Cancelled').length,
      today: apts.filter((a: any) => a.appointmentDate === today && a.status !== 'Cancelled').length,
      doctorsCount: (db.doctors || []).length,
      departmentsCount: (db.departments || []).length,
    };
    res.json(stats);
  });

  // Vite Integration:
  // In development, hook up Vite dev server middlewares.
  // In production, serve the built dist directory.
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Aruna Hospital Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
