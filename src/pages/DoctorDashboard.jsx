/**
 * DoctorDashboard.jsx — Doctor's private dashboard
 * Shows appointments assigned to the logged-in doctor
 * Allows Accept / Reject actions
 */

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getAppointments,
  updateAppointmentStatus,
} from '../data/db'

/** Status badge component */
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

export default function DoctorDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterDate, setFilterDate] = useState('')

  // Redirect if not doctor
  useEffect(() => {
    if (!user) { navigate('/login'); return }
    if (user.role !== 'doctor') { navigate('/'); return }
    loadAppointments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate])

  const loadAppointments = async () => {
    const all = await getAppointments()
    // Only show appointments for THIS doctor
    setAppointments(all.filter(a => a.doctorId === user.id))
  }

  const handleStatusChange = async (id, status) => {
    await updateAppointmentStatus(id, status)
    loadAppointments()
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Apply filters
  const filtered = appointments.filter(a => {
    const statusMatch = filterStatus === 'All' || a.status === filterStatus
    const dateMatch = !filterDate || a.date === filterDate
    return statusMatch && dateMatch
  })

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'Pending').length,
    accepted: appointments.filter(a => a.status === 'Accepted').length,
    rejected: appointments.filter(a => a.status === 'Rejected').length,
  }

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      {/* Header */}
      <header className="bg-white border-b border-border shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="https://res.cloudinary.com/dt4mqa1ba/image/upload/v1775300573/logo_vdhdad.png"
              alt="Logo"
              className="h-9 w-auto rounded-xl"
            />
            <div>
              <p className="text-xs font-semibold text-text-body uppercase tracking-wider">Doctor Dashboard</p>
              <p className="text-sm font-extrabold text-text-dark">{user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="hidden sm:block text-sm text-primary font-semibold hover:underline">
              View Site
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark px-4 py-2 rounded-xl transition-colors duration-200"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-extrabold text-text-dark">
            Welcome, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-text-body mt-1">
            {user?.specialization} · {user?.availability}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, color: 'bg-primary-light text-primary' },
            { label: 'Pending', value: stats.pending, color: 'bg-yellow-50 text-yellow-700' },
            { label: 'Accepted', value: stats.accepted, color: 'bg-green-50 text-green-700' },
            { label: 'Rejected', value: stats.rejected, color: 'bg-red-50 text-red-700' },
          ].map(s => (
            <div key={s.label} className={`rounded-2xl p-5 ${s.color.split(' ')[0]} border border-border`}>
              <p className={`text-2xl font-extrabold ${s.color.split(' ')[1]}`}>{s.value}</p>
              <p className="text-xs font-semibold text-text-body mt-1">{s.label} Appointments</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-border p-4 mb-5 flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-body">Status:</span>
            {['All', 'Pending', 'Accepted', 'Rejected'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors duration-200 ${filterStatus === s ? 'bg-primary text-white' : 'bg-gray-100 text-text-body hover:bg-primary-light hover:text-primary'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs font-semibold text-text-body">Date:</span>
            <input
              type="date"
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
              className="border border-border rounded-lg px-3 py-1.5 text-xs text-text-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            {filterDate && (
              <button onClick={() => setFilterDate('')} className="text-xs text-primary hover:underline">Clear</button>
            )}
          </div>
        </div>

        {/* Appointments Table */}
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="text-base font-extrabold text-text-dark">
              My Appointments
              <span className="ml-2 text-xs font-semibold text-text-body bg-gray-100 px-2 py-0.5 rounded-full">
                {filtered.length}
              </span>
            </h2>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-text-body text-sm font-medium">No appointments found</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-border">
                      <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Patient</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Phone</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Date</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Time</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Reason</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Status</th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-text-body uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map(appt => (
                      <tr key={appt.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-text-dark">{appt.patientName}</td>
                        <td className="px-6 py-4 text-text-body">{appt.phone}</td>
                        <td className="px-6 py-4 text-text-body">{appt.date}</td>
                        <td className="px-6 py-4 text-text-body">{appt.timeSlot}</td>
                        <td className="px-6 py-4 text-text-body max-w-xs truncate">{appt.reason || '—'}</td>
                        <td className="px-6 py-4"><StatusBadge status={appt.status} /></td>
                        <td className="px-6 py-4">
                          {appt.status === 'Pending' ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleStatusChange(appt.id, 'Accepted')}
                                className="text-xs font-semibold text-white bg-green-500 hover:bg-green-600 px-3 py-1.5 rounded-lg transition-colors"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleStatusChange(appt.id, 'Rejected')}
                                className="text-xs font-semibold text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg transition-colors"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-text-body italic">{appt.status}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="sm:hidden divide-y divide-border">
                {filtered.map(appt => (
                  <div key={appt.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-text-dark">{appt.patientName}</p>
                        <p className="text-xs text-text-body">{appt.phone}</p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div className="flex gap-4 text-xs text-text-body">
                      <span>📅 {appt.date}</span>
                      <span>🕐 {appt.timeSlot}</span>
                    </div>
                    {appt.reason && <p className="text-xs text-text-body">{appt.reason}</p>}
                    {appt.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStatusChange(appt.id, 'Accepted')}
                          className="flex-1 text-xs font-semibold text-white bg-green-500 hover:bg-green-600 py-2 rounded-lg transition-colors"
                        >
                          ✓ Accept
                        </button>
                        <button
                          onClick={() => handleStatusChange(appt.id, 'Rejected')}
                          className="flex-1 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 py-2 rounded-lg transition-colors"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
