/**
 * AppointmentPage.jsx — Patient Appointment Booking
 * Matches existing hospital theme (primary blue, Inter font, rounded cards)
 */

import React, { useState, useEffect } from 'react'
import { getDoctors, addAppointment, isSlotBooked } from '../data/db'

const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
]

export default function AppointmentPage() {
  const [doctors, setDoctors] = useState([])
  
  useEffect(() => {
    getDoctors().then(setDoctors)
  }, [])

  const [form, setForm] = useState({
    patientName: '',
    phone: '',
    email: '',
    doctorId: '',
    date: '',
    timeSlot: '',
    reason: '',
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [bookedAppt, setBookedAppt] = useState(null)

  // Minimum date = today
  const today = new Date().toISOString().split('T')[0]

  const handleChange = e => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    if (!form.patientName.trim()) newErrors.patientName = 'Patient name is required'
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required'
    else if (!/^\d{10}$/.test(form.phone.replace(/\s/g, '')))
      newErrors.phone = 'Enter valid 10-digit phone'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = 'Enter valid email address'
    if (!form.doctorId) newErrors.doctorId = 'Please select a doctor'
    if (!form.date) newErrors.date = 'Please select a date'
    if (!form.timeSlot) newErrors.timeSlot = 'Please select a time slot'
    return newErrors
  }

  const handleSubmit = async e => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    // Check for double booking
    const booked = await isSlotBooked(form.doctorId, form.date, form.timeSlot)
    if (booked) {
      setErrors(prev => ({
        ...prev,
        timeSlot: 'This slot is already booked. Please choose another.',
      }))
      return
    }

    const selectedDoctor = doctors.find(d => d.id === form.doctorId)
    const newAppt = await addAppointment({
      ...form,
      doctorName: selectedDoctor?.name || '',
    })
    setBookedAppt(newAppt)
    setSubmitted(true)
  }

  if (submitted && bookedAppt) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-light via-white to-blue-50 flex flex-col items-center justify-center px-4 font-inter">
        <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8 sm:p-10 border border-border text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-extrabold text-text-dark mb-2">Appointment Booked!</h2>
          <p className="text-sm text-text-body mb-6">
            Your appointment has been submitted successfully. The hospital will confirm shortly.
          </p>

          {/* Appointment Summary Card */}
          <div className="bg-primary-light rounded-2xl p-5 text-left space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-text-body font-medium">Patient</span>
              <span className="font-semibold text-text-dark">{bookedAppt.patientName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-body font-medium">Doctor</span>
              <span className="font-semibold text-text-dark">{bookedAppt.doctorName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-body font-medium">Date</span>
              <span className="font-semibold text-text-dark">{bookedAppt.date}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-body font-medium">Time</span>
              <span className="font-semibold text-text-dark">{bookedAppt.timeSlot}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-body font-medium">Status</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                {bookedAppt.status}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => { setSubmitted(false); setBookedAppt(null); setForm({ patientName: '', phone: '', email: '', doctorId: '', date: '', timeSlot: '', reason: '' }) }}
              className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 rounded-2xl transition-all duration-200"
            >
              Book Another Appointment
            </button>
            <a
              href="/"
              className="w-full border border-border text-text-dark font-semibold py-3 rounded-2xl transition-all duration-200 hover:bg-gray-50 text-center block"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      {/* Top Bar */}
      <div className="bg-white border-b border-border shadow-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <img
              src="https://res.cloudinary.com/dt4mqa1ba/image/upload/v1775300573/logo_vdhdad.png"
              alt="Bhagwant Hospital"
              className="h-9 w-auto rounded-xl"
            />
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-text-dark">Shree Bhagwant</p>
              <p className="text-[11px] text-text-body">Superspeciality Hospital</p>
            </div>
          </a>
          <a href="/" className="text-sm text-primary font-semibold hover:underline flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Site
          </a>
        </div>
      </div>

      {/* Page Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Section Header */}
        <div className="text-center mb-8">
          <span className="inline-block text-xs font-semibold tracking-[0.18em] uppercase text-primary bg-primary-light px-4 py-1.5 rounded-full mb-3">
            Book Online
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-dark mb-2">Book an Appointment</h1>
          <p className="text-text-body text-sm max-w-md mx-auto">
            Fill in your details below and we'll confirm your appointment promptly.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl border border-border shadow-sm p-7 sm:p-9">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Patient Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="appt-name" className="block text-xs font-semibold text-text-dark mb-1.5">
                  Patient Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="appt-name"
                  type="text"
                  name="patientName"
                  placeholder="Full name"
                  value={form.patientName}
                  onChange={handleChange}
                  className={`w-full border rounded-xl px-4 py-3 text-sm text-text-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200 ${errors.patientName ? 'border-red-400' : 'border-border'}`}
                />
                {errors.patientName && <p className="text-red-500 text-xs mt-1">{errors.patientName}</p>}
              </div>
              <div>
                <label htmlFor="appt-phone" className="block text-xs font-semibold text-text-dark mb-1.5">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="appt-phone"
                  type="tel"
                  name="phone"
                  placeholder="10-digit number"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={handleChange}
                  className={`w-full border rounded-xl px-4 py-3 text-sm text-text-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200 ${errors.phone ? 'border-red-400' : 'border-border'}`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="appt-email" className="block text-xs font-semibold text-text-dark mb-1.5">
                Email Address <span className="text-xs font-normal text-text-body">(Optional)</span>
              </label>
              <input
                id="appt-email"
                type="email"
                name="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={handleChange}
                className={`w-full border rounded-xl px-4 py-3 text-sm text-text-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200 ${errors.email ? 'border-red-400' : 'border-border'}`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Doctor Selection */}
            <div>
              <label htmlFor="appt-doctor" className="block text-xs font-semibold text-text-dark mb-1.5">
                Select Doctor <span className="text-red-500">*</span>
              </label>
              <select
                id="appt-doctor"
                name="doctorId"
                value={form.doctorId}
                onChange={handleChange}
                className={`w-full border rounded-xl px-4 py-3 text-sm text-text-dark bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200 ${errors.doctorId ? 'border-red-400' : 'border-border'}`}
              >
                <option value="" disabled>-- Choose a doctor --</option>
                {doctors.map(doc => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} — {doc.specialization}
                  </option>
                ))}
              </select>
              {errors.doctorId && <p className="text-red-500 text-xs mt-1">{errors.doctorId}</p>}
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="appt-date" className="block text-xs font-semibold text-text-dark mb-1.5">
                  Preferred Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="appt-date"
                  type="date"
                  name="date"
                  min={today}
                  value={form.date}
                  onChange={handleChange}
                  className={`w-full border rounded-xl px-4 py-3 text-sm text-text-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200 ${errors.date ? 'border-red-400' : 'border-border'}`}
                />
                {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
              </div>
              <div>
                <label htmlFor="appt-time" className="block text-xs font-semibold text-text-dark mb-1.5">
                  Time Slot <span className="text-red-500">*</span>
                </label>
                <select
                  id="appt-time"
                  name="timeSlot"
                  value={form.timeSlot}
                  onChange={handleChange}
                  className={`w-full border rounded-xl px-4 py-3 text-sm text-text-dark bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200 ${errors.timeSlot ? 'border-red-400' : 'border-border'}`}
                >
                  <option value="" disabled>-- Select time --</option>
                  {TIME_SLOTS.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
                {errors.timeSlot && <p className="text-red-500 text-xs mt-1">{errors.timeSlot}</p>}
              </div>
            </div>

            {/* Reason */}
            <div>
              <label htmlFor="appt-reason" className="block text-xs font-semibold text-text-dark mb-1.5">
                Reason / Chief Complaint <span className="text-xs font-normal text-text-body">(Optional)</span>
              </label>
              <textarea
                id="appt-reason"
                name="reason"
                rows={3}
                placeholder="Describe your symptoms or reason for visit..."
                value={form.reason}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-4 py-3 text-sm text-text-dark placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200"
              />
            </div>

            {/* Submit */}
            <button
              id="appt-submit-btn"
              type="submit"
              className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-4 rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Confirm Appointment
            </button>
          </form>
        </div>

        {/* Note */}
        <p className="text-center text-xs text-text-body mt-4">
          For emergencies, call <a href="tel:7057993990" className="text-primary font-semibold">70579 93990</a> immediately.
        </p>
      </div>
    </div>
  )
}
