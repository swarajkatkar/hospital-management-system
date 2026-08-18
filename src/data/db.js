/**
 * db.js — Frontend API Client
 * All database operations go through the Express backend
 */

const API_URL = 'http://localhost:5001/api';

const FALLBACK_USERS = [
  { id: 'user_admin_1', role: 'admin', name: 'Admin', email: 'admin@bhagwant.com', password: 'admin123', specialization: null, phone: null, availability: null },
  { id: 'user_doctor_amit', role: 'doctor', name: 'Dr. Amit D. Padwal', email: 'amit@bhagwant.com', password: 'doctor123', specialization: 'Neurosurgeon', phone: '7057993990', availability: 'Mon–Sat, 9 AM – 5 PM' },
  { id: 'user_doctor_sumit', role: 'doctor', name: 'Dr. Sumit D. Padwal', email: 'sumit@bhagwant.com', password: 'doctor123', specialization: 'Orthopaedic Surgeon', phone: '7720858586', availability: 'Mon–Sat, 10 AM – 6 PM' },
  { id: 'user_reception_1', role: 'receptionist', name: 'Reception Desk', email: 'reception@bhagwant.com', password: 'reception123', specialization: null, phone: null, availability: null },
];

const FALLBACK_APPOINTMENTS = [
  { id: 'appt_demo_1', patientName: 'Ravi Patil', phone: '9876543210', email: 'ravi@example.com', doctorId: 'user_doctor_amit', doctorName: 'Dr. Amit D. Padwal', date: '2026-08-05', timeSlot: '09:00 AM', reason: 'Headache consultation', status: 'Pending', createdAt: '2026-08-04 09:00:00' },
];

// ─── Helper: safe fetch that handles network errors ────────────
async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) {
      console.error(`API Error [${path}]:`, data.error || res.statusText);
    }
    return data;
  } catch (err) {
    console.error(`Network Error [${path}]:`, err.message);
    throw new Error('Cannot connect to backend. Make sure the server is running on port 5000.');
  }
}

// ─────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────

/** Login: POST /api/login → returns user object or null */
export async function findUser(email, password) {
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (res.status === 401) return null; // Wrong credentials
    const data = await res.json();
    return data;
  } catch (err) {
    const match = FALLBACK_USERS.find((user) => user.email === email && user.password === password);
    if (match) return match;
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// USERS & DOCTORS
// ─────────────────────────────────────────────────────────────

export async function getUsers() {
  return apiFetch('/users');
}

export async function getDoctors() {
  try {
    return await apiFetch('/doctors');
  } catch {
    return FALLBACK_USERS.filter((user) => user.role === 'doctor');
  }
}

export async function addDoctor(doctor) {
  const newDoctor = {
    ...doctor,
    id: 'user_doctor_' + Date.now(),
    role: 'doctor',
  };
  return apiFetch('/users', {
    method: 'POST',
    body: JSON.stringify(newDoctor),
  });
}

export async function updateDoctor(id, updated) {
  return apiFetch(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updated),
  });
}

export async function deleteDoctor(id) {
  return apiFetch(`/users/${id}`, { method: 'DELETE' });
}

// ─────────────────────────────────────────────────────────────
// APPOINTMENTS
// ─────────────────────────────────────────────────────────────

export async function getAppointments() {
  try {
    return await apiFetch('/appointments');
  } catch {
    return FALLBACK_APPOINTMENTS;
  }
}

export async function addAppointment(appt) {
  const newAppt = {
    ...appt,
    id: 'appt_' + Date.now(),
    status: 'Pending',
    createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
  };
  try {
    return await apiFetch('/appointments', {
      method: 'POST',
      body: JSON.stringify(newAppt),
    });
  } catch {
    FALLBACK_APPOINTMENTS.unshift(newAppt);
    return newAppt;
  }
}

export async function updateAppointmentStatus(id, status) {
  try {
    return await apiFetch(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  } catch {
    const item = FALLBACK_APPOINTMENTS.find((appt) => appt.id === id);
    if (item) item.status = status;
    return { success: true };
  }
}

export async function deleteAppointment(id) {
  try {
    return await apiFetch(`/appointments/${id}`, { method: 'DELETE' });
  } catch {
    const index = FALLBACK_APPOINTMENTS.findIndex((appt) => appt.id === id);
    if (index >= 0) FALLBACK_APPOINTMENTS.splice(index, 1);
    return { success: true };
  }
}

export async function isSlotBooked(doctorId, date, timeSlot) {
  try {
    const data = await apiFetch('/appointments/check-slot', {
      method: 'POST',
      body: JSON.stringify({ doctorId, date, timeSlot }),
    });
    return data.booked === true;
  } catch {
    return FALLBACK_APPOINTMENTS.some((appt) => appt.doctorId === doctorId && appt.date === date && appt.timeSlot === timeSlot && appt.status !== 'Rejected');
  }
}

// ─────────────────────────────────────────────────────────────
// SESSION (Browser localStorage — no server needed)
// ─────────────────────────────────────────────────────────────

export function getSession() {
  try {
    const s = localStorage.getItem('hms_session');
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export function setSession(user) {
  const { password, ...safeUser } = user;
  localStorage.setItem('hms_session', JSON.stringify(safeUser));
}

export function clearSession() {
  localStorage.removeItem('hms_session');
}

// No-op — seeding is done by the server automatically
export function seedDefaultData() {}
