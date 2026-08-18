/**
 * App.jsx — Main Application Router
 *
 * Routes:
 *   /             → Hospital website (all existing sections — UNCHANGED)
 *   /login        → HMS Login Page
 *   /appointment  → Patient Appointment Booking
 *   /doctor       → Doctor Dashboard (protected)
 *   /admin        → Admin Dashboard (protected)
 */

import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'

// ─── Existing Components (DO NOT MODIFY) ────────────────────
import Header from './components/Header'
import Hero from './components/Hero'
import Highlights from './components/Highlights'
import About from './components/About'
import Doctor from './components/Doctor'
import Services from './components/Services'
import Facilities from './components/Facilities'
import NeuroHighlight from './components/NeuroHighlight'
import Gallery from './components/Gallery'
import Contact from './components/Contact'
import Footer from './components/Footer'

// ─── New HMS Pages ───────────────────────────────────────────
import LoginPage from './pages/LoginPage'
import AppointmentPage from './pages/AppointmentPage'
import DoctorDashboard from './pages/DoctorDashboard'
import AdminDashboard from './pages/AdminDashboard'
import ReceptionistDashboard from './pages/ReceptionistDashboard'

/** Home page — existing hospital website (completely unchanged) */
function HomePage() {
  return (
    <div className="w-full overflow-x-hidden">
      <Header />
      <Hero />
      <Highlights />
      <About />
      <Doctor />
      <Services />
      <Facilities />
      <NeuroHighlight />
      <Gallery />
      <Contact />
      <Footer />

      {/* ── HMS Quick Access FAB (Floating Action Button) ── */}
      {/* Adds HMS login access WITHOUT changing the existing UI */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 font-inter">
        <a
          href="/appointment"
          id="book-appt-fab"
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Book Appointment
        </a>
        <a
          href="/login"
          id="staff-login-fab"
          className="flex items-center gap-2 bg-white border border-border text-text-body hover:text-primary hover:border-primary text-xs font-semibold px-3 py-1.5 rounded-full shadow-md transition-all duration-200"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          Staff Login
        </a>
      </div>
    </div>
  )
}

/** 404 page */
function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center font-inter bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-extrabold text-primary mb-4">404</h1>
        <p className="text-text-body mb-6">Page not found.</p>
        <Link to="/" className="text-primary font-semibold hover:underline">← Back to Home</Link>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      {/* ── Existing website (unchanged) ── */}
      <Route path="/" element={<HomePage />} />

      {/* ── New HMS Routes ── */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/appointment" element={<AppointmentPage />} />
      <Route path="/doctor" element={<DoctorDashboard />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/receptionist" element={<ReceptionistDashboard />} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
