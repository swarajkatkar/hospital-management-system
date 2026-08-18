/**
 * LoginPage.jsx — Role-based Login Page
 * Matches existing hospital theme: primary blue (#0B5ED7), Inter font, rounded cards
 */

import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.email.trim() || !form.password.trim()) {
      setError('Please enter both email and password.')
      return
    }

    setLoading(true)
    // Small delay to simulate network
    await new Promise(r => setTimeout(r, 500))

    const result = await login(form.email.trim(), form.password)
    setLoading(false)

    if (!result.success) {
      setError(result.error)
      return
    }

    // Role-based redirect
    if (result.role === 'admin') navigate('/admin')
    else if (result.role === 'doctor') navigate('/doctor')
    else if (result.role === 'receptionist') navigate('/receptionist')
    else navigate('/appointment')
  }

  // Quick-fill demo credentials
  const fillDemo = (email, password) => {
    setForm({ email, password })
    setError('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-white to-blue-50 flex flex-col items-center justify-center px-4 font-inter">
      {/* Back to site */}
      <a
        href="/"
        className="mb-8 flex items-center gap-2 text-primary text-sm font-semibold hover:underline"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Hospital Website
      </a>

      {/* Card */}
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8 sm:p-10 border border-border">
        {/* Logo & Title */}
        <div className="flex flex-col items-center mb-8">
          <img
            src="https://res.cloudinary.com/dt4mqa1ba/image/upload/v1775300573/logo_vdhdad.png"
            alt="Bhagwant Hospital"
            className="h-14 w-auto mb-4 rounded-xl"
          />
          <h1 className="text-2xl font-extrabold text-text-dark">HMS Login</h1>
          <p className="text-sm text-text-body mt-1">Hospital Management System</p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-text-dark mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              placeholder="you@bhagwant.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-border rounded-xl px-4 py-3 text-sm text-text-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-text-dark mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                className="w-full border border-border rounded-xl px-4 py-3 pr-11 text-sm text-text-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-body hover:text-primary transition-colors"
                aria-label="Toggle password"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3.5 rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Signing in...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-text-body font-medium">Demo Credentials</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Quick Demo Fill Buttons */}
        <div className="space-y-2">
          <button
            id="demo-admin-btn"
            onClick={() => fillDemo('admin@bhagwant.com', 'admin123')}
            className="w-full flex items-center gap-3 border border-border hover:border-primary hover:bg-primary-light text-sm text-text-dark font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            <span className="w-7 h-7 bg-red-100 text-red-600 rounded-lg flex items-center justify-center text-xs font-bold shrink-0">A</span>
            <div className="text-left">
              <p className="font-semibold text-text-dark leading-none mb-0.5">Admin Login</p>
              <p className="text-xs text-text-body">admin@bhagwant.com</p>
            </div>
          </button>
          <button
            id="demo-doctor-amit-btn"
            onClick={() => fillDemo('amit@bhagwant.com', 'doctor123')}
            className="w-full flex items-center gap-3 border border-border hover:border-primary hover:bg-primary-light text-sm text-text-dark font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            <span className="w-7 h-7 bg-primary-light text-primary rounded-lg flex items-center justify-center text-xs font-bold shrink-0">D</span>
            <div className="text-left">
              <p className="font-semibold text-text-dark leading-none mb-0.5">Dr. Amit Padwal</p>
              <p className="text-xs text-text-body">amit@bhagwant.com</p>
            </div>
          </button>
          <button
            id="demo-doctor-sumit-btn"
            onClick={() => fillDemo('sumit@bhagwant.com', 'doctor123')}
            className="w-full flex items-center gap-3 border border-border hover:border-primary hover:bg-primary-light text-sm text-text-dark font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            <span className="w-7 h-7 bg-primary-light text-primary rounded-lg flex items-center justify-center text-xs font-bold shrink-0">D</span>
            <div className="text-left">
              <p className="font-semibold text-text-dark leading-none mb-0.5">Dr. Sumit Padwal</p>
              <p className="text-xs text-text-body">sumit@bhagwant.com</p>
            </div>
          </button>
          <button
            id="demo-receptionist-btn"
            onClick={() => fillDemo('reception@bhagwant.com', 'reception123')}
            className="w-full flex items-center gap-3 border border-border hover:border-primary hover:bg-primary-light text-sm text-text-dark font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            <span className="w-7 h-7 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-xs font-bold shrink-0">R</span>
            <div className="text-left">
              <p className="font-semibold text-text-dark leading-none mb-0.5">Reception Desk</p>
              <p className="text-xs text-text-body">reception@bhagwant.com</p>
            </div>
          </button>
        </div>

        {/* Book appointment link */}
        <p className="text-center text-xs text-text-body mt-6">
          Want to book an appointment?{' '}
          <a href="/appointment" className="text-primary font-semibold hover:underline">
            Click here
          </a>
        </p>
      </div>

      <p className="text-xs text-text-body mt-6">
        © 2025 Shree Bhagwant Superspeciality Hospital
      </p>
    </div>
  )
}
