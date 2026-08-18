import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getDoctors,
  getAppointments,
  updateAppointmentStatus,
  deleteAppointment,
} from '../data/db'

export default function ReceptionistDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    if (user.role !== 'receptionist' && user.role !== 'admin') {
      navigate('/')
      return
    }
    loadData()
  }, [user, navigate])

  const loadData = async () => {
    const [docData, apptData] = await Promise.all([getDoctors(), getAppointments()])
    setDoctors(docData)
    setAppointments(apptData)
  }

  const handleStatusChange = async (id, status) => {
    await updateAppointmentStatus(id, status)
    loadData()
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this appointment?')) {
      await deleteAppointment(id)
      loadData()
    }
  }

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appt) => filter === 'All' || appt.status === filter)
  }, [appointments, filter])

  const stats = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'Pending').length,
    accepted: appointments.filter((a) => a.status === 'Accepted').length,
    rejected: appointments.filter((a) => a.status === 'Rejected').length,
  }), [appointments])

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      <header className="bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-body">Reception Desk</p>
            <h1 className="text-lg font-extrabold text-text-dark">{user?.name || 'Receptionist'}</h1>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="text-sm text-primary font-semibold hover:underline">View Site</a>
            <button onClick={() => { logout(); navigate('/') }} className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold">Logout</button>
          </div>
        </div>
      </header>

      <main className="max-h-screen overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[{label:'Total', value:stats.total, color:'bg-primary-light text-primary'},{label:'Pending', value:stats.pending, color:'bg-yellow-50 text-yellow-700'},{label:'Accepted', value:stats.accepted, color:'bg-green-50 text-green-700'},{label:'Rejected', value:stats.rejected, color:'bg-red-50 text-red-700'}].map((item) => (
            <div key={item.label} className={`rounded-2xl border border-border p-4 ${item.color}`}>
              <p className="text-2xl font-extrabold">{item.value}</p>
              <p className="text-xs font-semibold uppercase tracking-wide mt-1">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-border shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {['All','Pending','Accepted','Rejected'].map((status) => (
              <button key={status} onClick={() => setFilter(status)} className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${filter === status ? 'bg-primary text-white' : 'bg-gray-100 text-text-body'}`}>
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-base font-extrabold text-text-dark">Appointment Queue</h2>
            <span className="text-xs font-semibold text-text-body bg-gray-100 px-2.5 py-1 rounded-full">{filteredAppointments.length}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-border">
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-body">Patient</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-body">Doctor</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-body">Date</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-body">Time</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-body">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-body">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAppointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-text-dark">{appt.patientName}</td>
                    <td className="px-6 py-4 text-text-body">{appt.doctorName}</td>
                    <td className="px-6 py-4 text-text-body">{appt.date}</td>
                    <td className="px-6 py-4 text-text-body">{appt.timeSlot}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${appt.status === 'Accepted' ? 'bg-green-100 text-green-700' : appt.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {appt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => handleStatusChange(appt.id, 'Accepted')} className="text-xs font-semibold bg-green-500 text-white px-3 py-1.5 rounded-lg">Accept</button>
                        <button onClick={() => handleStatusChange(appt.id, 'Rejected')} className="text-xs font-semibold bg-red-500 text-white px-3 py-1.5 rounded-lg">Reject</button>
                        <button onClick={() => handleDelete(appt.id)} className="text-xs font-semibold border border-border px-3 py-1.5 rounded-lg">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-2xl border border-border shadow-sm p-5">
          <h2 className="text-base font-extrabold text-text-dark mb-3">Available Doctors</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {doctors.map((doctor) => (
              <div key={doctor.id} className="border border-border rounded-xl p-3">
                <p className="font-semibold text-text-dark">{doctor.name}</p>
                <p className="text-sm text-text-body">{doctor.specialization}</p>
                <p className="text-xs text-text-body mt-1">{doctor.availability || 'Consultation available'}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
