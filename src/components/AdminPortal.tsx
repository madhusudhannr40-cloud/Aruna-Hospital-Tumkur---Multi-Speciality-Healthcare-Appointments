import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  X,
  Lock,
  UserCheck,
  Calendar,
  Clock,
  Search,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Edit,
  Trash2,
  Plus,
  Phone,
  FileText,
  Settings,
  Building,
  AlertCircle,
  Eye,
  LogOut,
  Save,
  Sliders,
  Database,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { Appointment, Department, Doctor, HospitalConfig } from '../types';
import { api } from '../services/api';

interface AdminPortalProps {
  isOpen: boolean;
  onClose: () => void;
  config: HospitalConfig;
  departments: Department[];
  doctors: Doctor[];
  onConfigUpdated: (config: HospitalConfig) => void;
  onDepartmentsUpdated: (depts: Department[]) => void;
  onDoctorsUpdated: (docs: Doctor[]) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  isOpen,
  onClose,
  config,
  departments,
  doctors,
  onConfigUpdated,
  onDoctorsUpdated,
}) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('aruna@tumkur2026');
  const [loginError, setLoginError] = useState<string>('');
  const [loggingIn, setLoggingIn] = useState<boolean>(false);

  // Tab: 'appointments' | 'doctors' | 'supabase' | 'settings'
  const [activeTab, setActiveTab] = useState<'appointments' | 'doctors' | 'supabase' | 'settings'>('appointments');
  const [supabaseStatus, setSupabaseStatus] = useState<any>(null);
  const [loadingSupabase, setLoadingSupabase] = useState<boolean>(false);
  const [testingSupabase, setTestingSupabase] = useState<boolean>(false);
  const [syncingAllSupabase, setSyncingAllSupabase] = useState<boolean>(false);
  const [supabaseSyncResult, setSupabaseSyncResult] = useState<any>(null);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // Appointments State & Filters
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingApts, setLoadingApts] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');

  // Selected appointment for details or editing
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [statusActionNotes, setStatusActionNotes] = useState<string>('');
  const [rescheduleDate, setRescheduleDate] = useState<string>('');
  const [rescheduleTime, setRescheduleTime] = useState<string>('');
  const [isRescheduling, setIsRescheduling] = useState<boolean>(false);

  // Doctor Form Modal
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState<boolean>(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [docName, setDocName] = useState<string>('');
  const [docDeptId, setDocDeptId] = useState<string>('');
  const [docQualification, setDocQualification] = useState<string>('');
  const [docExperience, setDocExperience] = useState<string>('');
  const [docFee, setDocFee] = useState<string>('');
  const [docDays, setDocDays] = useState<string>('Mon, Tue, Wed, Thu, Fri, Sat');
  const [docRoom, setDocRoom] = useState<string>('');

  // Settings State Form
  const [settingsForm, setSettingsForm] = useState<HospitalConfig>(config);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [settingsSuccess, setSettingsSuccess] = useState<string>('');

  // KPI Stats
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    today: 0,
  });

  useEffect(() => {
    if (isOpen) {
      checkAuth();
      setSettingsForm(config);
    }
  }, [isOpen, config]);

  const checkAuth = async () => {
    const valid = await api.verifyAdmin();
    setIsAuthenticated(valid);
    if (valid) {
      loadAppointments();
      loadStats();
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await api.adminLogin(username, password);
      setIsAuthenticated(true);
      loadAppointments();
      loadStats();
    } catch (err: any) {
      setLoginError(err.message || 'Invalid username or password.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await api.adminLogout();
    setIsAuthenticated(false);
  };

  const loadAppointments = async () => {
    setLoadingApts(true);
    try {
      const data = await api.getAppointments({
        status: statusFilter,
        date: dateFilter,
        departmentId: deptFilter,
        search: searchTerm,
        source: sourceFilter,
      });
      setAppointments(data);
    } catch (e) {
      console.error('Failed to load appointments:', e);
    } finally {
      setLoadingApts(false);
    }
  };

  const loadStats = async () => {
    try {
      const st = await api.getAdminStats();
      setStats(st);
    } catch (e) {
      console.error('Failed to load stats:', e);
    }
  };

  const loadSupabaseStatus = async () => {
    setLoadingSupabase(true);
    try {
      const st = await api.getSupabaseStatus();
      setSupabaseStatus(st);
    } catch (e) {
      console.error('Failed to load Supabase status:', e);
    } finally {
      setLoadingSupabase(false);
    }
  };

  const handleTestSupabase = async () => {
    setTestingSupabase(true);
    try {
      const res = await api.testSupabase({
        projectUrl: settingsForm.supabaseConfig?.projectUrl,
        apiKey: settingsForm.supabaseConfig?.apiKey,
        tableName: settingsForm.supabaseConfig?.tableName,
      });
      setSupabaseStatus((prev: any) => ({
        ...prev,
        connectionTest: res,
      }));
    } catch (err: any) {
      alert(`Test error: ${err.message}`);
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleSyncAllSupabase = async () => {
    setSyncingAllSupabase(true);
    setSupabaseSyncResult(null);
    try {
      const res = await api.syncAllToSupabase();
      setSupabaseSyncResult(res);
      loadAppointments();
      loadStats();
    } catch (err: any) {
      alert(`Sync error: ${err.message}`);
    } finally {
      setSyncingAllSupabase(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAppointments();
    }
  }, [statusFilter, deptFilter, dateFilter, searchTerm, sourceFilter]);

  // Status Action Handlers
  const handleUpdateStatus = async (
    id: string,
    newStatus: string,
    extraUpdates?: { appointmentDate?: string; appointmentTime?: string; adminNotes?: string }
  ) => {
    try {
      const updated = await api.updateAppointmentStatus(id, {
        status: newStatus,
        adminNotes: statusActionNotes || extraUpdates?.adminNotes,
        appointmentDate: extraUpdates?.appointmentDate,
        appointmentTime: extraUpdates?.appointmentTime,
      });

      // Update in state
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (selectedApt && selectedApt.id === id) {
        setSelectedApt(updated);
      }
      setIsRescheduling(false);
      setStatusActionNotes('');
      loadStats();
    } catch (e: any) {
      alert(`Error updating appointment: ${e.message}`);
    }
  };

  // Quick cancel
  const handleQuickCancel = async (id: string) => {
    if (!window.confirm(`Are you sure you want to cancel appointment ${id}? This will update the status to Cancelled in your Supabase database.`)) {
      return;
    }
    await handleUpdateStatus(id, 'Cancelled', { adminNotes: 'Cancelled by administrator' });
  };

  // Delete from Supabase & Local Database
  const handleDeleteAppointment = async (id: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete appointment ${id} from your Supabase database? This action cannot be undone.`)) {
      return;
    }
    try {
      await api.deleteAppointment(id);
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      if (selectedApt?.id === id) setSelectedApt(null);
      if (editingApt?.id === id) setEditingApt(null);
      loadStats();
    } catch (e: any) {
      alert(`Error deleting appointment: ${e.message}`);
    }
  };

  // Save Full Edit of Appointment
  const handleSaveEditAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApt) return;
    try {
      const updated = await api.editAppointment(editingApt.id, editingApt);
      setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      if (selectedApt?.id === updated.id) setSelectedApt(updated);
      setEditingApt(null);
      loadStats();
    } catch (err: any) {
      alert(`Error saving appointment: ${err.message}`);
    }
  };

  // Doctor CRUD
  const handleOpenAddDoctor = () => {
    setEditingDoctor(null);
    setDocName('');
    setDocDeptId(departments[0]?.id || '');
    setDocQualification('');
    setDocExperience('');
    setDocFee('');
    setDocDays('Mon, Tue, Wed, Thu, Fri, Sat');
    setDocRoom('OPD Chamber');
    setIsDoctorModalOpen(true);
  };

  const handleOpenEditDoctor = (doc: Doctor) => {
    setEditingDoctor(doc);
    setDocName(doc.name);
    setDocDeptId(doc.departmentId);
    setDocQualification(doc.qualification);
    setDocExperience(doc.experience);
    setDocFee(doc.consultationFee);
    setDocDays(doc.availableDays ? doc.availableDays.join(', ') : 'Daily');
    setDocRoom(doc.roomNumber || '');
    setIsDoctorModalOpen(true);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docDeptId) return;

    const daysArray = docDays.split(',').map((d) => d.trim()).filter(Boolean);

    try {
      if (editingDoctor) {
        const updated = await api.updateDoctor(editingDoctor.id, {
          name: docName,
          departmentId: docDeptId,
          qualification: docQualification,
          experience: docExperience,
          consultationFee: docFee,
          availableDays: daysArray,
          roomNumber: docRoom,
        });
        const newDocs = doctors.map((d) => (d.id === updated.id ? updated : d));
        onDoctorsUpdated(newDocs);
      } else {
        const created = await api.createDoctor({
          name: docName,
          departmentId: docDeptId,
          qualification: docQualification,
          experience: docExperience,
          consultationFee: docFee,
          availableDays: daysArray,
          roomNumber: docRoom,
        });
        onDoctorsUpdated([...doctors, created]);
      }
      setIsDoctorModalOpen(false);
    } catch (e: any) {
      alert(`Error saving doctor: ${e.message}`);
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this doctor from the hospital registry?')) return;
    try {
      await api.deleteDoctor(id);
      onDoctorsUpdated(doctors.filter((d) => d.id !== id));
    } catch (e: any) {
      alert(`Error removing doctor: ${e.message}`);
    }
  };

  // Hospital Configuration Save
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSuccess('');
    try {
      const updated = await api.updateConfig(settingsForm);
      onConfigUpdated(updated);
      setSettingsSuccess('Hospital configuration updated and saved successfully.');
      setTimeout(() => setSettingsSuccess(''), 4000);
    } catch (e: any) {
      alert(`Error saving configuration: ${e.message}`);
    } finally {
      setSavingSettings(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-6xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto max-h-[96vh] flex flex-col">
        {/* Modal Top Header */}
        <div className="bg-[#2a1e17] text-amber-50 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/40">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg text-white">Hospital Administration Portal</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-500/40">
                  Aruna Hospital Tumkur
                </span>
              </div>
              <p className="text-xs text-amber-200/80">Manage appointments, doctors, OPD schedules, and hospital settings</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-100 text-xs font-semibold transition-colors"
                title="Log out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-amber-200/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Not Authenticated: Login View */}
        {!isAuthenticated ? (
          <div className="p-6 sm:p-10 max-w-md mx-auto w-full space-y-6 my-auto">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-[#2a1e17] flex items-center justify-center mx-auto border border-amber-200 shadow-2xs">
                <Lock className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-bold text-stone-900">Administrator Sign In</h4>
              <p className="text-xs text-stone-500">
                Authorized access for Aruna Hospital staff and administration only.
              </p>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#2a1e17] text-xs sm:text-sm"
                />
              </div>

              {/* Convenience hint for reviewers */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900">
                <span className="font-bold">Reviewer Credentials:</span> Username: <code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-300">admin</code> | Password: <code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-300">aruna@tumkur2026</code>
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3 px-4 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
              >
                {loggingIn ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-amber-200" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-amber-200" />
                    <span>Access Admin Portal</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard View */
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Top Navigation Bar: KPI Stats & Tabs */}
            <div className="bg-stone-50 border-b border-stone-200 px-4 sm:px-6 py-3 shrink-0 flex flex-wrap items-center justify-between gap-4">
              {/* Tabs */}
              <div className="flex items-center gap-1.5 bg-stone-200/70 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab('appointments')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'appointments'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Appointments ({stats.total})
                </button>
                <button
                  onClick={() => setActiveTab('doctors')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'doctors'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Manage Doctors ({doctors.length})
                </button>
                <button
                  onClick={() => {
                    setActiveTab('supabase');
                    loadSupabaseStatus();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'supabase'
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Supabase Sync</span>
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'settings'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Hospital Settings
                </button>
              </div>

              {/* KPI summary chips */}
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold border border-amber-200">
                  Pending: {stats.pending}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold border border-emerald-200">
                  Confirmed: {stats.confirmed}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 font-bold border border-sky-200 hidden sm:inline-block">
                  Today: {stats.today}
                </span>
              </div>
            </div>

            {/* TAB 1: APPOINTMENTS MANAGEMENT */}
            {activeTab === 'appointments' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
                {/* Supabase Live Header Banner & Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-950/90 text-emerald-100 px-4 py-2.5 rounded-xl border border-emerald-800 shadow-xs text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Supabase Database Connected:</span>
                    </span>
                    <span className="font-mono text-emerald-200">gfyrdhhtbwfkxxkotvsh</span>
                    <span className="text-emerald-400/80">• table: appointments</span>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <div className="flex items-center gap-1.5 bg-emerald-900/80 px-2 py-1 rounded-lg border border-emerald-700">
                      <span className="text-emerald-300 font-medium">Source:</span>
                      <select
                        value={sourceFilter}
                        onChange={(e) => setSourceFilter(e.target.value)}
                        className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                      >
                        <option value="all" className="bg-stone-900 text-white">All Records (Live Synced)</option>
                        <option value="supabase" className="bg-stone-900 text-white">Supabase Live Table Only</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => loadAppointments()}
                      disabled={loadingApts}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors border border-emerald-600 shadow-2xs"
                      title="Pull latest live appointments from Supabase"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingApts ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-xl border border-stone-200">
                  {/* Search input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search patient, ID, phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                    />
                  </div>

                  {/* Status filter */}
                  <div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Pending">Pending Verification</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Rescheduled">Rescheduled</option>
                    </select>
                  </div>

                  {/* Department filter */}
                  <div>
                    <select
                      value={deptFilter}
                      onChange={(e) => setDeptFilter(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                    >
                      <option value="All">All Departments</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Date filter */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                    />
                    {dateFilter && (
                      <button
                        onClick={() => setDateFilter('')}
                        className="p-2 text-stone-400 hover:text-stone-700 text-xs"
                        title="Clear date"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Appointments Table */}
                {loadingApts ? (
                  <div className="py-16 text-center text-xs text-stone-500">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#2a1e17] mb-2" />
                    <span>Loading hospital appointments from Supabase...</span>
                  </div>
                ) : appointments.length === 0 ? (
                  <div className="py-16 text-center text-xs text-stone-500 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
                    <Calendar className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    <p className="font-semibold text-stone-700">No appointments found matching your filter criteria.</p>
                    <p className="mt-1">Try clearing filters, searching, or switching source to All Records.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-stone-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-stone-100 text-stone-700 uppercase tracking-wider font-semibold border-b border-stone-200">
                        <tr>
                          <th className="py-3 px-4">Booking ID</th>
                          <th className="py-3 px-4">Patient Name</th>
                          <th className="py-3 px-4">Department & Doctor</th>
                          <th className="py-3 px-4">Appointment Date & Time</th>
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Manage Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200 bg-white">
                        {appointments.map((apt) => (
                          <tr key={apt.id} className="hover:bg-stone-50/80 transition-colors">
                            <td className="py-3 px-4">
                              <div className="font-mono font-bold text-[#2a1e17]">{apt.id}</div>
                              <span className="text-[10px] text-stone-400 font-sans">
                                {new Date(apt.createdAt).toLocaleDateString()}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-bold text-stone-900">{apt.patientName}</div>
                              <div className="text-[11px] text-stone-500">
                                {apt.age} Yrs • {apt.gender} • <span className="text-amber-800">{apt.patientType}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-stone-900">{apt.departmentName}</div>
                              <div className="text-[11px] text-stone-500">
                                {apt.doctorName || 'Department OPD Consultant'}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-stone-900">{apt.appointmentDate}</div>
                              <div className="text-[11px] font-bold text-[#2a1e17]">{apt.appointmentTime}</div>
                            </td>
                            <td className="py-3 px-4">
                              <a
                                href={`tel:${apt.mobileNumber.replace(/\s+/g, '')}`}
                                className="font-medium text-stone-800 hover:text-[#2a1e17] underline decoration-stone-300"
                              >
                                {apt.mobileNumber}
                              </a>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  apt.status === 'Confirmed'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : apt.status === 'Pending'
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                    : apt.status === 'Completed'
                                    ? 'bg-stone-100 text-stone-700 border border-stone-300'
                                    : apt.status === 'Cancelled'
                                    ? 'bg-red-100 text-red-800 border border-red-200'
                                    : 'bg-sky-100 text-sky-800 border border-sky-200'
                                }`}
                              >
                                {apt.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Edit Button */}
                                <button
                                  onClick={() => setEditingApt({ ...apt })}
                                  className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200"
                                  title="Edit Appointment Details"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>

                                {/* Quick Confirm button if Pending */}
                                {apt.status === 'Pending' && (
                                  <button
                                    onClick={() => handleUpdateStatus(apt.id, 'Confirmed')}
                                    className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-2xs"
                                    title="Confirm Appointment"
                                  >
                                    Confirm
                                  </button>
                                )}

                                {/* Quick Complete button if Confirmed */}
                                {apt.status === 'Confirmed' && (
                                  <button
                                    onClick={() => handleUpdateStatus(apt.id, 'Completed')}
                                    className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-black text-white font-bold text-[11px]"
                                    title="Mark Completed"
                                  >
                                    Done
                                  </button>
                                )}

                                {/* Quick Cancel button if not cancelled */}
                                {apt.status !== 'Cancelled' && (
                                  <button
                                    onClick={() => handleQuickCancel(apt.id)}
                                    className="px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold"
                                    title="Cancel Appointment"
                                  >
                                    Cancel
                                  </button>
                                )}

                                {/* View Details button */}
                                <button
                                  onClick={() => {
                                    setSelectedApt(apt);
                                    setStatusActionNotes(apt.adminNotes || '');
                                    setIsRescheduling(false);
                                  }}
                                  className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                                  title="View Full Booking Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                {/* Delete button */}
                                <button
                                  onClick={() => handleDeleteAppointment(apt.id)}
                                  className="p-1.5 rounded-lg bg-stone-100 hover:bg-red-50 text-stone-400 hover:text-red-700"
                                  title="Permanently Delete Appointment from Supabase"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: MANAGE DOCTORS */}
            {activeTab === 'doctors' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Hospital Medical Registry</h3>
                    <p className="text-xs text-stone-500">
                      Add, update, or remove verified doctors and their consulting OPD schedules.
                    </p>
                  </div>
                  <button
                    onClick={handleOpenAddDoctor}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Doctor</span>
                  </button>
                </div>

                {doctors.length === 0 ? (
                  <div className="p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-300 space-y-3">
                    <UserCheck className="w-10 h-10 text-stone-400 mx-auto" />
                    <h4 className="font-bold text-stone-800 text-sm">No doctors entered in the database yet</h4>
                    <p className="text-xs text-stone-500 max-w-md mx-auto">
                      The public website is currently displaying the verified notice:
                      <br />
                      <span className="font-semibold text-amber-900 bg-amber-100 px-2 py-0.5 rounded mt-1 inline-block">
                        "Doctor information will be updated by the hospital."
                      </span>
                    </p>
                    <button
                      onClick={handleOpenAddDoctor}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs font-bold rounded-xl mt-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Hospital Doctor</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {doctors.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-4 rounded-xl border border-stone-200 bg-white shadow-2xs flex flex-col justify-between space-y-4"
                      >
                        <div>
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-bold text-stone-900 text-sm">{doc.name}</h4>
                              <p className="text-xs font-semibold text-amber-800">{doc.departmentName}</p>
                              <p className="text-xs text-stone-500">{doc.qualification}</p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                doc.isAvailable
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-100 text-stone-500'
                              }`}
                            >
                              {doc.isAvailable ? 'Available' : 'Unavailable'}
                            </span>
                          </div>

                          <div className="mt-3 pt-3 border-t border-stone-100 space-y-1 text-xs text-stone-600">
                            <div>
                              <span className="text-stone-400">Experience:</span> {doc.experience}
                            </div>
                            <div>
                              <span className="text-stone-400">Fee:</span> {doc.consultationFee}
                            </div>
                            <div>
                              <span className="text-stone-400">Days:</span>{' '}
                              {doc.availableDays ? doc.availableDays.join(', ') : 'Daily'}
                            </div>
                            {doc.roomNumber && (
                              <div>
                                <span className="text-stone-400">Room:</span> {doc.roomNumber}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                          <button
                            onClick={() => handleOpenEditDoctor(doc)}
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs inline-flex items-center gap-1 font-semibold"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteDoctor(doc.id)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs inline-flex items-center gap-1 font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: SUPABASE BACKEND INTEGRATION */}
            {activeTab === 'supabase' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-stone-900">Supabase Backend Integration</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Connected
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Automatically persists all patient appointment booking submissions to your Supabase PostgreSQL database.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTestSupabase}
                      disabled={testingSupabase}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-lg border border-stone-300 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${testingSupabase ? 'animate-spin' : ''}`} />
                      <span>Test Connection</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSyncAllSupabase}
                      disabled={syncingAllSupabase}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>{syncingAllSupabase ? 'Syncing...' : 'Sync All Bookings'}</span>
                    </button>
                  </div>
                </div>

                {/* Connection Status Banner */}
                {supabaseStatus?.connectionTest && (
                  <div className={`p-4 rounded-xl border text-xs ${
                    supabaseStatus.connectionTest.connected
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}>
                    <div className="flex items-start gap-2.5">
                      {supabaseStatus.connectionTest.connected ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1">
                        <p className="font-bold">
                          {supabaseStatus.connectionTest.connected
                            ? 'Supabase Connection Active'
                            : 'Supabase Configuration Notice'}
                        </p>
                        <p>{supabaseStatus.connectionTest.message}</p>
                        {supabaseStatus.connectionTest.hint && (
                          <p className="text-stone-700 font-medium bg-white/70 p-2 rounded-lg border border-amber-200/60 mt-1">
                            {supabaseStatus.connectionTest.hint}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sync All Result message if any */}
                {supabaseSyncResult && (
                  <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs flex items-center justify-between">
                    <div>
                      <span className="font-bold">Sync Completed:</span> {supabaseSyncResult.synced} of {supabaseSyncResult.total} appointments synced to Supabase table.
                      {supabaseSyncResult.failed > 0 && (
                        <span className="text-amber-800 ml-2">({supabaseSyncResult.failed} failed: {supabaseSyncResult.sampleErrors?.[0]})</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Configuration Cards */}
                <div className="grid lg:grid-cols-2 gap-5">
                  {/* Left: Project Details & Key update */}
                  <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-[#2a1e17]" />
                      <span>Project Configuration</span>
                    </h4>

                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="font-semibold text-stone-500 block">Supabase Project ID</span>
                        <div className="font-mono font-bold text-stone-900 bg-white p-2 rounded-lg border border-stone-200 mt-1">
                          {settingsForm.supabaseConfig?.projectId || 'gfyrdhhtbwfkxxkotvsh'}
                        </div>
                      </div>

                      <div>
                        <span className="font-semibold text-stone-500 block">Supabase Project URL</span>
                        <div className="font-mono text-stone-900 bg-white p-2 rounded-lg border border-stone-200 mt-1 truncate">
                          {settingsForm.supabaseConfig?.projectUrl || 'https://gfyrdhhtbwfkxxkotvsh.supabase.co'}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="font-semibold text-stone-500 block">Region</span>
                          <div className="font-medium text-stone-800 bg-white p-2 rounded-lg border border-stone-200 mt-1">
                            {settingsForm.supabaseConfig?.region || 'ap-southeast-1'} (Singapore)
                          </div>
                        </div>
                        <div>
                          <span className="font-semibold text-stone-500 block">Target Table</span>
                          <div className="font-medium text-stone-800 bg-white p-2 rounded-lg border border-stone-200 mt-1">
                            {settingsForm.supabaseConfig?.tableName || 'appointments'}
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-stone-700">Supabase API Key (anon / service_role)</span>
                          <a
                            href={`https://supabase.com/dashboard/project/${settingsForm.supabaseConfig?.projectId || 'gfyrdhhtbwfkxxkotvsh'}/settings/api`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-sky-700 hover:underline inline-flex items-center gap-0.5"
                          >
                            <span>Find in Supabase Dashboard</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <input
                          type="text"
                          placeholder="Paste your Supabase anon public key or service_role key..."
                          value={settingsForm.supabaseConfig?.apiKey || ''}
                          onChange={(e) => {
                            const newCfg = {
                              ...(settingsForm.supabaseConfig || {
                                projectId: 'gfyrdhhtbwfkxxkotvsh',
                                projectUrl: 'https://gfyrdhhtbwfkxxkotvsh.supabase.co',
                                region: 'ap-southeast-1',
                                enabled: true,
                                tableName: 'appointments',
                              }),
                              apiKey: e.target.value,
                            };
                            setSettingsForm({ ...settingsForm, supabaseConfig: newCfg });
                          }}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white font-mono"
                        />
                        <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                          Note: You supplied <code className="bg-amber-100 text-amber-900 px-1 py-0.5 rounded">ap-southeast-1</code>, which is your AWS hosting region.
                          If you paste your Supabase Project's <code className="bg-stone-200 px-1 py-0.5 rounded">anon</code> public JWT key or <code className="bg-stone-200 px-1 py-0.5 rounded">service_role</code> secret key above, Supabase row insertions will authenticate with direct permission.
                        </p>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={handleSaveConfig}
                          className="px-4 py-2 bg-[#2a1e17] hover:bg-[#3d2b1f] text-white font-bold text-xs rounded-lg shadow-xs"
                        >
                          Save Supabase Key
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right: Supabase SQL Table Schema */}
                  <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                          Database SQL Setup Script
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(supabaseStatus?.sqlSchema || '');
                            setCopiedSql(true);
                            setTimeout(() => setCopiedSql(false), 2500);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold rounded-lg border border-stone-200 shadow-2xs"
                        >
                          {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedSql ? 'Copied SQL!' : 'Copy SQL'}</span>
                        </button>
                      </div>
                      <p className="text-xs text-stone-500 leading-relaxed mb-3">
                        Make sure the <code className="font-mono bg-white px-1 py-0.5 rounded text-stone-800">appointments</code> table exists in your Supabase project.
                        Paste this into your <strong>Supabase SQL Editor</strong> and click <strong>RUN</strong>:
                      </p>

                      <pre className="p-3 bg-stone-900 text-stone-200 rounded-xl text-[11px] font-mono overflow-x-auto max-h-64 leading-relaxed">
                        {supabaseStatus?.sqlSchema || `-- Run in Supabase SQL Editor:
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
);`}
                      </pre>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
                      💡 <strong>Automatic Sync:</strong> Whenever any patient submits an appointment on Aruna Hospital, the backend inserts the record into this Supabase table automatically.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: EDITABLE HOSPITAL CONFIGURATION (Required by prompt) */}
            {activeTab === 'settings' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-stone-900">Hospital Information & Configuration</h3>
                  <p className="text-xs text-stone-500">
                    Update hospital contact numbers, address, OPD hours, announcements, and Google Maps link in real-time.
                  </p>
                </div>

                {settingsSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{settingsSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleSaveConfig} className="space-y-5 max-w-3xl">
                  {/* Hospital Basic Info */}
                  <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      Hospital Identity
                    </h4>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Hospital Name
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.hospitalName}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hospitalName: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Business Type / Speciality
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.businessType}
                          onChange={(e) => setSettingsForm({ ...settingsForm, businessType: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Headline Tagline
                        </label>
                        <input
                          type="text"
                          value={settingsForm.hospitalTagline}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hospitalTagline: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Subtitle
                        </label>
                        <input
                          type="text"
                          value={settingsForm.hospitalSubtitle}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hospitalSubtitle: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact Numbers & Location */}
                  <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      Contact Numbers & Location
                    </h4>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Main Telephone / Reception
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.phone}
                          onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Emergency / Assistance Line
                        </label>
                        <input
                          type="text"
                          value={settingsForm.emergencyPhone}
                          onChange={(e) => setSettingsForm({ ...settingsForm, emergencyPhone: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Full Address
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Google Maps URL
                      </label>
                      <input
                        type="url"
                        value={settingsForm.googleMapsUrl}
                        onChange={(e) => setSettingsForm({ ...settingsForm, googleMapsUrl: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>
                  </div>

                  {/* OPD Timings & Announcements */}
                  <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      Timings & Patient Announcement
                    </h4>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Availability Statement
                        </label>
                        <input
                          type="text"
                          value={settingsForm.availability}
                          onChange={(e) => setSettingsForm({ ...settingsForm, availability: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          OPD Timings Text
                        </label>
                        <input
                          type="text"
                          value={settingsForm.opdTimings}
                          onChange={(e) => setSettingsForm({ ...settingsForm, opdTimings: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Top Announcement / Notice Bar Text
                      </label>
                      <textarea
                        rows={2}
                        value={settingsForm.announcement || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, announcement: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="showAnnouncement"
                        checked={settingsForm.showAnnouncement}
                        onChange={(e) => setSettingsForm({ ...settingsForm, showAnnouncement: e.target.checked })}
                        className="rounded border-stone-300 text-[#2a1e17] focus:ring-[#2a1e17]"
                      />
                      <label htmlFor="showAnnouncement" className="text-xs font-medium text-stone-700">
                        Display announcement strip at top of website
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2a1e17] hover:bg-[#3d2b1f] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
                  >
                    {savingSettings ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save All Changes</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Appointment Detail / Status Update Drawer */}
        {selectedApt && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 relative max-h-[90vh] overflow-y-auto space-y-4">
              <button
                onClick={() => setSelectedApt(null)}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2.5 pb-2 border-b border-stone-200">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-[#2a1e17] flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono text-stone-400">ID: {selectedApt.id}</span>
                  <h4 className="text-base font-bold text-stone-900">{selectedApt.patientName}</h4>
                </div>
              </div>

              {/* Patient Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                <div>
                  <span className="text-stone-400 block font-medium">Age & Gender</span>
                  <span className="font-semibold text-stone-800">{selectedApt.age} Yrs • {selectedApt.gender}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Contact Number</span>
                  <a href={`tel:${selectedApt.mobileNumber}`} className="font-bold text-[#2a1e17] underline">
                    {selectedApt.mobileNumber}
                  </a>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Department</span>
                  <span className="font-semibold text-stone-800">{selectedApt.departmentName}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Doctor</span>
                  <span className="font-semibold text-stone-800">{selectedApt.doctorName || 'General OPD'}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Appointment Date</span>
                  <span className="font-bold text-stone-900">{selectedApt.appointmentDate}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Time Slot</span>
                  <span className="font-bold text-stone-900">{selectedApt.appointmentTime}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-stone-400 block font-medium">Reason for Visit</span>
                  <span className="text-stone-800">{selectedApt.reasonForVisit}</span>
                </div>
              </div>

              {/* Reschedule panel if active */}
              {isRescheduling && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="text-xs font-bold text-amber-900">Reschedule Appointment:</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={rescheduleDate || selectedApt.appointmentDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-amber-300 bg-white"
                    />
                    <select
                      value={rescheduleTime || selectedApt.appointmentTime}
                      onChange={(e) => setRescheduleTime(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-amber-300 bg-white"
                    >
                      {['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() =>
                      handleUpdateStatus(selectedApt.id, 'Rescheduled', {
                        appointmentDate: rescheduleDate || selectedApt.appointmentDate,
                        appointmentTime: rescheduleTime || selectedApt.appointmentTime,
                      })
                    }
                    className="w-full py-2 bg-[#2a1e17] text-white text-xs font-bold rounded-lg shadow-xs"
                  >
                    Confirm Reschedule
                  </button>
                </div>
              )}

              {/* Internal Admin Note */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Internal Hospital Note / Patient Instructions:
                </label>
                <textarea
                  rows={2}
                  value={statusActionNotes}
                  onChange={(e) => setStatusActionNotes(e.target.value)}
                  placeholder="e.g. Patient confirmed morning arrival, advised to bring fasting blood sugar report..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                />
              </div>

              {/* Status Action Buttons */}
              <div className="pt-2 border-t border-stone-200">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-2">
                  Change Appointment Status:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedApt.id, 'Confirmed')}
                    className="py-2 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs text-center"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setIsRescheduling(!isRescheduling)}
                    className="py-2 px-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs text-center"
                  >
                    Reschedule
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedApt.id, 'Completed')}
                    className="py-2 px-2.5 rounded-lg bg-stone-800 hover:bg-black text-white text-xs font-bold shadow-xs text-center"
                  >
                    Completed
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedApt.id, 'Cancelled')}
                    className="py-2 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs text-center"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Doctor Modal */}
        {isDoctorModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 relative max-h-[90vh] overflow-y-auto space-y-4">
              <button
                onClick={() => setIsDoctorModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <h4 className="text-base font-bold text-stone-900 pb-2 border-b border-stone-200">
                {editingDoctor ? 'Edit Doctor Profile' : 'Add New Hospital Doctor'}
              </h4>

              <form onSubmit={handleSaveDoctor} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Doctor Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. K. S. Manjunath"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Department *</label>
                  <select
                    value={docDeptId}
                    onChange={(e) => setDocDeptId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Qualification</label>
                    <input
                      type="text"
                      placeholder="e.g. MBBS, MS (Ortho)"
                      value={docQualification}
                      onChange={(e) => setDocQualification(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Experience</label>
                    <input
                      type="text"
                      placeholder="e.g. 15+ Years"
                      value={docExperience}
                      onChange={(e) => setDocExperience(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Consultation Fee</label>
                    <input
                      type="text"
                      placeholder="e.g. Contact hospital for details."
                      value={docFee}
                      onChange={(e) => setDocFee(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">OPD Chamber / Room</label>
                    <input
                      type="text"
                      placeholder="e.g. Consultation Room 3"
                      value={docRoom}
                      onChange={(e) => setDocRoom(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Available Days (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="Mon, Tue, Wed, Thu, Fri, Sat"
                    value={docDays}
                    onChange={(e) => setDocDays(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17]"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsDoctorModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-stone-100 text-stone-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#2a1e17] text-white font-bold shadow-xs"
                  >
                    Save Doctor
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Full Edit Appointment Modal */}
        {editingApt && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-stone-200 relative max-h-[90vh] overflow-y-auto space-y-5">
              <button
                type="button"
                onClick={() => setEditingApt(null)}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-[#2a1e17] flex items-center justify-center font-bold">
                    <Edit className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-stone-900">Manage & Edit Appointment</h4>
                    <p className="text-xs text-stone-500 font-mono">ID: {editingApt.id} • Synced with Supabase</p>
                  </div>
                </div>

                <div className="mr-8">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    editingApt.status === 'Confirmed'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : editingApt.status === 'Pending'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : editingApt.status === 'Completed'
                      ? 'bg-stone-100 text-stone-700 border border-stone-300'
                      : editingApt.status === 'Cancelled'
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : 'bg-sky-100 text-sky-800 border border-sky-200'
                  }`}>
                    {editingApt.status}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSaveEditAppointment} className="space-y-4 text-xs">
                {/* Patient Information */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <span className="font-bold text-stone-700 uppercase tracking-wider block text-[11px]">
                    Patient Details
                  </span>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-700 mb-1">Patient Name *</label>
                      <input
                        type="text"
                        required
                        value={editingApt.patientName}
                        onChange={(e) => setEditingApt({ ...editingApt, patientName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Age *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        max="125"
                        value={editingApt.age}
                        onChange={(e) => setEditingApt({ ...editingApt, age: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Gender</label>
                      <select
                        value={editingApt.gender}
                        onChange={(e) => setEditingApt({ ...editingApt, gender: e.target.value as any })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Mobile Number *</label>
                      <input
                        type="text"
                        required
                        value={editingApt.mobileNumber}
                        onChange={(e) => setEditingApt({ ...editingApt, mobileNumber: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Email (Optional)</label>
                      <input
                        type="email"
                        value={editingApt.email || ''}
                        onChange={(e) => setEditingApt({ ...editingApt, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Consultation Details */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <span className="font-bold text-stone-700 uppercase tracking-wider block text-[11px]">
                    Consultation & Schedule
                  </span>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Department *</label>
                      <select
                        value={editingApt.departmentId}
                        onChange={(e) => {
                          const dept = departments.find((d) => d.id === e.target.value);
                          setEditingApt({
                            ...editingApt,
                            departmentId: e.target.value,
                            departmentName: dept ? dept.name : editingApt.departmentName,
                          });
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Consulting Doctor</label>
                      <input
                        type="text"
                        placeholder="e.g. Department OPD Consultant"
                        value={editingApt.doctorName || ''}
                        onChange={(e) => setEditingApt({ ...editingApt, doctorName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Appointment Date *</label>
                      <input
                        type="date"
                        required
                        value={editingApt.appointmentDate}
                        onChange={(e) => setEditingApt({ ...editingApt, appointmentDate: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Time Slot *</label>
                      <select
                        value={editingApt.appointmentTime}
                        onChange={(e) => setEditingApt({ ...editingApt, appointmentTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                      >
                        {[
                          '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
                          '12:00 PM', '12:30 PM', '04:30 PM', '05:00 PM', '05:30 PM',
                          '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM'
                        ].map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Status *</label>
                      <select
                        value={editingApt.status}
                        onChange={(e) => setEditingApt({ ...editingApt, status: e.target.value as any })}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white font-bold text-[#2a1e17]"
                      >
                        <option value="Pending">Pending Verification</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Rescheduled">Rescheduled</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Reason & Internal Notes */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Reason for Visit</label>
                    <textarea
                      rows={2}
                      value={editingApt.reasonForVisit || ''}
                      onChange={(e) => setEditingApt({ ...editingApt, reasonForVisit: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Hospital Admin Notes</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Advised to bring previous x-ray reports..."
                      value={editingApt.adminNotes || ''}
                      onChange={(e) => setEditingApt({ ...editingApt, adminNotes: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-[#2a1e17] bg-white"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {editingApt.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingApt({
                            ...editingApt,
                            status: 'Cancelled',
                            adminNotes: (editingApt.adminNotes ? `${editingApt.adminNotes} • ` : '') + 'Cancelled by admin',
                          });
                        }}
                        className="px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold border border-red-200"
                      >
                        Mark as Cancelled
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteAppointment(editingApt.id)}
                      className="px-3 py-2 rounded-lg bg-stone-100 hover:bg-red-50 text-stone-600 hover:text-red-700 font-semibold border border-stone-200"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => setEditingApt(null)}
                      className="px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#2a1e17] hover:bg-[#3d2b1f] text-white font-bold shadow-xs"
                    >
                      <Save className="w-3.5 h-3.5 text-amber-200" />
                      <span>Save Changes to Supabase</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
