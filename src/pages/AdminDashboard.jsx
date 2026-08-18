/**
 * AdminDashboard.jsx — Admin Control Panel
 * Features:
 *  - Overview stats
 *  - Manage Doctors (Add / Edit / Delete)
 *  - View all Appointments (filter + delete)
 *  - View all Patients (derived from appointments)
 */

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getDoctors, addDoctor, updateDoctor, deleteDoctor,
  getAppointments, deleteAppointment, updateAppointmentStatus,
} from '../data/db'

/** Status badge */
function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Accepted: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

/** Sidebar nav item */
function NavItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors duration-200 ${
        active
          ? 'bg-primary text-white shadow-sm'
          : 'text-text-body hover:bg-primary-light hover:text-primary'
      }`}
    >
      <span className="text-base">{icon}</span>
      {label}
    </button>
  )
}

// ─── Doctor Form Modal ────────────────────────────────────────
function DoctorFormModal({ doctor, onSave, onClose }) {
  const [form, setForm] = useState(
    doctor || { name: '', email: '', password: 'doctor123', specialization: '', phone: '', availability: '' }
  )
  const [errors, setErrors] = useState({})

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleSubmit = e => {
    e.preventDefault()
    const newErrors = {}
    if (!form.name.trim()) newErrors.name = 'Name required'
    if (!form.email.trim()) newErrors.email = 'Email required'
    if (!form.specialization.trim()) newErrors.specialization = 'Specialization required'
    if (!form.phone.trim()) newErrors.phone = 'Phone required'
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return }
    onSave(form)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg p-7 z-10"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-extrabold text-text-dark">
            {doctor ? 'Edit Doctor' : 'Add New Doctor'}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">
            <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1">Full Name *</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Dr. Full Name"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.name ? 'border-red-400' : 'border-border'}`} />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Specialization */}
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1">Specialization *</label>
            <input name="specialization" value={form.specialization} onChange={handleChange} placeholder="e.g. Cardiologist"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.specialization ? 'border-red-400' : 'border-border'}`} />
            {errors.specialization && <p className="text-red-500 text-xs mt-1">{errors.specialization}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1">Email *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="doctor@bhagwant.com"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.email ? 'border-red-400' : 'border-border'}`} />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1">Phone *</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit number"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors ${errors.phone ? 'border-red-400' : 'border-border'}`} />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>

          {/* Availability */}
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1">Availability</label>
            <input name="availability" value={form.availability} onChange={handleChange} placeholder="e.g. Mon–Fri, 9 AM – 5 PM"
              className="w-full border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors" />
          </div>

          {/* Password (for new doctors) */}
          {!doctor && (
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1">Login Password</label>
              <input name="password" value={form.password} onChange={handleChange} placeholder="Password"
                className="w-full border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors" />
              <p className="text-xs text-text-body mt-1">Default: doctor123</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-border text-text-dark font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 bg-primary hover:bg-primary-dark text-white font-semibold py-2.5 rounded-xl transition-colors text-sm shadow-sm">
              {doctor ? 'Save Changes' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────
export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('overview')
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [showDoctorModal, setShowDoctorModal] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [apptFilter, setApptFilter] = useState('All')
  const [apptDoctorFilter, setApptDoctorFilter] = useState('All')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Redirect if not admin
  useEffect(() => {
    if (!user) { navigate('/login'); return }
    if (user.role !== 'admin') { navigate('/'); return }
    loadData()
  }, [user, navigate])

  const loadData = async () => {
    const docs = await getDoctors()
    const appts = await getAppointments()
    setDoctors(docs)
    setAppointments(appts)
  }

  const handleLogout = () => { logout(); navigate('/') }

  // Doctor CRUD
  const handleSaveDoctor = async (form) => {
    if (editingDoctor) {
      await updateDoctor(editingDoctor.id, form)
    } else {
      await addDoctor(form)
    }
    loadData()
    setShowDoctorModal(false)
    setEditingDoctor(null)
  }

  const handleEditDoctor = (doc) => {
    setEditingDoctor(doc)
    setShowDoctorModal(true)
  }

  const handleDeleteDoctor = async (id) => {
    if (window.confirm('Delete this doctor? Their appointments will remain.')) {
      await deleteDoctor(id)
      loadData()
    }
  }

  // Appointment actions
  const handleDeleteAppt = async (id) => {
    if (window.confirm('Delete this appointment?')) {
      await deleteAppointment(id)
      loadData()
    }
  }

  const handleApptStatusChange = async (id, status) => {
    await updateAppointmentStatus(id, status)
    loadData()
  }

  // Stats
  const stats = {
    doctors: doctors.length,
    appointments: appointments.length,
    pending: appointments.filter(a => a.status === 'Pending').length,
    accepted: appointments.filter(a => a.status === 'Accepted').length,
  }

  // Unique patients derived from appointments
  const patients = [...new Map(appointments.map(a => [a.phone, a])).values()]

  // Filtered appointments
  const filteredAppts = appointments.filter(a => {
    const sm = apptFilter === 'All' || a.status === apptFilter
    const dm = apptDoctorFilter === 'All' || a.doctorId === apptDoctorFilter
    return sm && dm
  })

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'doctors', label: 'Doctors', icon: '👨‍⚕️' },
    { id: 'appointments', label: 'Appointments', icon: '📅' },
    { id: 'patients', label: 'Patients', icon: '🧑‍🤝‍🧑' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 font-inter flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full z-50 w-64 bg-white border-r border-border flex flex-col transition-transform duration-300
        lg:static lg:translate-x-0 lg:z-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <img src="https://res.cloudinary.com/dt4mqa1ba/image/upload/v1775300573/logo_vdhdad.png"
              alt="Logo" className="h-9 w-auto rounded-xl" />
            <div>
              <p className="text-[10px] font-semibold text-text-body uppercase tracking-wider">Admin Panel</p>
              <p className="text-sm font-extrabold text-text-dark">HMS</p>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-4 space-y-1">
          {tabs.map(t => (
            <NavItem
              key={t.id}
              icon={t.icon}
              label={t.label}
              active={activeTab === t.id}
              onClick={() => { setActiveTab(t.id); setSidebarOpen(false) }}
            />
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-border space-y-2">
          <a href="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-text-body hover:bg-primary-light hover:text-primary transition-colors duration-200">
            🌐 View Website
          </a>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors duration-200">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-border shadow-sm sticky top-0 z-30">
          <div className="px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mobile hamburger */}
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
                <svg className="w-5 h-5 text-text-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-base font-extrabold text-text-dark capitalize">
                {tabs.find(t => t.id === activeTab)?.icon} {tabs.find(t => t.id === activeTab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden sm:block text-text-body font-medium">Admin:</span>
              <span className="font-semibold text-text-dark">{user?.name || 'Admin'}</span>
            </div>
          </div>
        </header>

        {/* Tab Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">

          {/* ── OVERVIEW TAB ──────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Doctors', value: stats.doctors, icon: '👨‍⚕️', color: 'bg-blue-50 text-blue-600' },
                  { label: 'Total Appointments', value: stats.appointments, icon: '📅', color: 'bg-purple-50 text-purple-600' },
                  { label: 'Pending', value: stats.pending, icon: '⏳', color: 'bg-yellow-50 text-yellow-600' },
                  { label: 'Accepted', value: stats.accepted, icon: '✅', color: 'bg-green-50 text-green-600' },
                ].map(s => (
                  <div key={s.label} className="bg-white rounded-2xl border border-border p-5 shadow-sm">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color.split(' ')[0]} text-xl mb-3`}>
                      {s.icon}
                    </div>
                    <p className="text-2xl font-extrabold text-text-dark">{s.value}</p>
                    <p className="text-xs font-semibold text-text-body mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Recent Appointments */}
              <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-text-dark">Recent Appointments</h2>
                  <button onClick={() => setActiveTab('appointments')} className="text-xs text-primary font-semibold hover:underline">
                    View All →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-border">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Patient</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider hidden sm:table-cell">Doctor</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Date</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {appointments.slice(0, 5).map(appt => (
                        <tr key={appt.id} className="hover:bg-gray-50">
                          <td className="px-6 py-3 font-semibold text-text-dark">{appt.patientName}</td>
                          <td className="px-6 py-3 text-text-body hidden sm:table-cell">{appt.doctorName}</td>
                          <td className="px-6 py-3 text-text-body">{appt.date}</td>
                          <td className="px-6 py-3"><StatusBadge status={appt.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Doctors Quick View */}
              <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-text-dark">Doctors</h2>
                  <button onClick={() => setActiveTab('doctors')} className="text-xs text-primary font-semibold hover:underline">
                    Manage →
                  </button>
                </div>
                <div className="divide-y divide-border">
                  {doctors.map(doc => (
                    <div key={doc.id} className="px-6 py-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-text-dark text-sm">{doc.name}</p>
                        <p className="text-xs text-text-body">{doc.specialization}</p>
                      </div>
                      <span className="text-xs bg-primary-light text-primary px-3 py-1 rounded-full font-medium">
                        {appointments.filter(a => a.doctorId === doc.id).length} appts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── DOCTORS TAB ──────────────────────────────── */}
          {activeTab === 'doctors' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-text-body">{doctors.length} doctor(s) registered</p>
                <button
                  id="add-doctor-btn"
                  onClick={() => { setEditingDoctor(null); setShowDoctorModal(true) }}
                  className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Add Doctor
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {doctors.map(doc => (
                  <div key={doc.id} className="bg-white rounded-2xl border border-border shadow-sm p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 bg-primary-light rounded-xl flex items-center justify-center text-primary font-extrabold text-sm shrink-0">
                        {doc.name.split(' ').pop()[0]}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleEditDoctor(doc)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-primary-light hover:text-primary rounded-lg transition-colors text-text-body"
                          title="Edit"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteDoctor(doc.id)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-text-body"
                          title="Delete"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <h3 className="font-extrabold text-text-dark text-sm mb-0.5">{doc.name}</h3>
                    <p className="text-xs text-primary font-medium mb-2">{doc.specialization}</p>
                    <div className="space-y-1 text-xs text-text-body">
                      <p>📞 {doc.phone}</p>
                      <p>✉️ {doc.email}</p>
                      {doc.availability && <p>🕐 {doc.availability}</p>}
                    </div>
                    <div className="mt-3 pt-3 border-t border-border">
                      <span className="text-xs text-text-body">
                        {appointments.filter(a => a.doctorId === doc.id).length} total appointments
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── APPOINTMENTS TAB ─────────────────────────── */}
          {activeTab === 'appointments' && (
            <div className="space-y-5">
              {/* Filters */}
              <div className="bg-white rounded-2xl border border-border p-4 flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-text-body">Status:</span>
                  {['All', 'Pending', 'Accepted', 'Rejected'].map(s => (
                    <button key={s} onClick={() => setApptFilter(s)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors duration-200 ${apptFilter === s ? 'bg-primary text-white' : 'bg-gray-100 text-text-body hover:bg-primary-light hover:text-primary'}`}>
                      {s}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-text-body">Doctor:</span>
                  <select value={apptDoctorFilter} onChange={e => setApptDoctorFilter(e.target.value)}
                    className="border border-border rounded-lg px-3 py-1.5 text-xs text-text-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white">
                    <option value="All">All Doctors</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h2 className="text-base font-extrabold text-text-dark">
                    All Appointments
                    <span className="ml-2 text-xs font-semibold text-text-body bg-gray-100 px-2 py-0.5 rounded-full">
                      {filteredAppts.length}
                    </span>
                  </h2>
                </div>

                {filteredAppts.length === 0 ? (
                  <div className="text-center py-16 text-text-body text-sm">No appointments found.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b border-border">
                          {['Patient', 'Doctor', 'Date', 'Time', 'Status', 'Actions'].map(h => (
                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredAppts.map(appt => (
                          <tr key={appt.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-5 py-3">
                              <p className="font-semibold text-text-dark">{appt.patientName}</p>
                              <p className="text-xs text-text-body">{appt.phone}</p>
                            </td>
                            <td className="px-5 py-3 text-text-body text-xs">{appt.doctorName}</td>
                            <td className="px-5 py-3 text-text-body text-xs">{appt.date}</td>
                            <td className="px-5 py-3 text-text-body text-xs">{appt.timeSlot}</td>
                            <td className="px-5 py-3"><StatusBadge status={appt.status} /></td>
                            <td className="px-5 py-3">
                              <div className="flex gap-1.5">
                                {appt.status === 'Pending' && (
                                  <>
                                    <button onClick={() => handleApptStatusChange(appt.id, 'Accepted')}
                                      className="text-xs text-white bg-green-500 hover:bg-green-600 px-2.5 py-1 rounded-lg transition-colors">✓</button>
                                    <button onClick={() => handleApptStatusChange(appt.id, 'Rejected')}
                                      className="text-xs text-white bg-yellow-500 hover:bg-yellow-600 px-2.5 py-1 rounded-lg transition-colors">✕</button>
                                  </>
                                )}
                                <button onClick={() => handleDeleteAppt(appt.id)}
                                  className="text-xs text-white bg-red-500 hover:bg-red-600 px-2.5 py-1 rounded-lg transition-colors">🗑</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── PATIENTS TAB ─────────────────────────────── */}
          {activeTab === 'patients' && (
            <div className="space-y-5">
              <p className="text-sm text-text-body">{patients.length} unique patient(s) derived from appointments</p>

              <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h2 className="text-base font-extrabold text-text-dark">Patient Records</h2>
                </div>
                {patients.length === 0 ? (
                  <div className="text-center py-16 text-text-body text-sm">No patients yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b border-border">
                          {['#', 'Patient Name', 'Phone', 'Email', 'Last Appt', 'Total Appts'].map(h => (
                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {patients.map((p, i) => {
                          const patientAppts = appointments.filter(a => a.phone === p.phone)
                          const lastAppt = patientAppts.sort((a, b) => b.date.localeCompare(a.date))[0]
                          return (
                            <tr key={p.phone} className="hover:bg-gray-50 transition-colors">
                              <td className="px-5 py-3 text-text-body">{i + 1}</td>
                              <td className="px-5 py-3 font-semibold text-text-dark">{p.patientName}</td>
                              <td className="px-5 py-3 text-text-body">{p.phone}</td>
                              <td className="px-5 py-3 text-text-body">{p.email || '—'}</td>
                              <td className="px-5 py-3 text-text-body">{lastAppt?.date || '—'}</td>
                              <td className="px-5 py-3">
                                <span className="bg-primary-light text-primary text-xs font-semibold px-2.5 py-0.5 rounded-full">
                                  {patientAppts.length}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Doctor Form Modal */}
      {showDoctorModal && (
        <DoctorFormModal
          doctor={editingDoctor}
          onSave={handleSaveDoctor}
          onClose={() => { setShowDoctorModal(false); setEditingDoctor(null) }}
        />
      )}
    </div>
  )
}
