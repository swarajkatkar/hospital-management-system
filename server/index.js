/**
 * server/index.js — Express + MySQL Backend with local fallback mode
 * Hospital Management System — Bhagwant Hospital
 */

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 5001;

// ─── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// ─── Health Check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Backend is working ✅', mode: dbReady ? 'MySQL' : 'fallback' });
});

// ─── Database Setup ───────────────────────────────────────────
let pool = null;
let dbReady = false;

const DB_CONFIG = {
  host: 'localhost',
  user: 'root',
  password: '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const fallbackUsers = [
  { id: 'user_admin_1', role: 'admin', name: 'Admin', email: 'admin@bhagwant.com', password: 'admin123', specialization: null, phone: null, availability: null },
  { id: 'user_doctor_amit', role: 'doctor', name: 'Dr. Amit D. Padwal', email: 'amit@bhagwant.com', password: 'doctor123', specialization: 'Neurosurgeon', phone: '7057993990', availability: 'Mon–Sat, 9 AM – 5 PM' },
  { id: 'user_doctor_sumit', role: 'doctor', name: 'Dr. Sumit D. Padwal', email: 'sumit@bhagwant.com', password: 'doctor123', specialization: 'Orthopaedic Surgeon', phone: '7720858586', availability: 'Mon–Sat, 10 AM – 6 PM' },
  { id: 'user_reception_1', role: 'receptionist', name: 'Reception Desk', email: 'reception@bhagwant.com', password: 'reception123', specialization: null, phone: null, availability: null },
];

const fallbackAppointments = [
  { id: 'appt_demo_1', patientName: 'Ravi Patil', phone: '9876543210', email: 'ravi@example.com', doctorId: 'user_doctor_amit', doctorName: 'Dr. Amit D. Padwal', date: '2026-08-05', timeSlot: '09:00 AM', reason: 'Headache consultation', status: 'Pending', createdAt: '2026-08-04 09:00:00' },
];

function safeUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

async function initDatabase() {
  try {
    const tempPool = mysql.createPool({ ...DB_CONFIG, database: undefined });
    await tempPool.query('CREATE DATABASE IF NOT EXISTS bhagwant_hospital');
    console.log('✅ Database "bhagwant_hospital" ready.');
    await tempPool.end();

    pool = mysql.createPool({ ...DB_CONFIG, database: 'bhagwant_hospital' });

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(50) PRIMARY KEY,
        role VARCHAR(20) NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL,
        specialization VARCHAR(100),
        phone VARCHAR(20),
        availability VARCHAR(100)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(50) PRIMARY KEY,
        patientName VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100),
        doctorId VARCHAR(50) NOT NULL,
        doctorName VARCHAR(100) NOT NULL,
        date DATE NOT NULL,
        timeSlot VARCHAR(20) NOT NULL,
        reason TEXT,
        status VARCHAR(20) DEFAULT 'Pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [existing] = await pool.query('SELECT id FROM users WHERE id = ?', ['user_admin_1']);
    if (existing.length === 0) {
      await pool.query(`
        INSERT INTO users (id, role, name, email, password, specialization, phone, availability) VALUES 
        ('user_admin_1', 'admin', 'Admin', 'admin@bhagwant.com', 'admin123', NULL, NULL, NULL),
        ('user_doctor_amit', 'doctor', 'Dr. Amit D. Padwal', 'amit@bhagwant.com', 'doctor123', 'Neurosurgeon', '7057993990', 'Mon–Sat, 9 AM – 5 PM'),
        ('user_doctor_sumit', 'doctor', 'Dr. Sumit D. Padwal', 'sumit@bhagwant.com', 'doctor123', 'Orthopaedic Surgeon', '7720858586', 'Mon–Sat, 10 AM – 6 PM'),
        ('user_reception_1', 'receptionist', 'Reception Desk', 'reception@bhagwant.com', 'reception123', NULL, NULL, NULL)
      `);
      console.log('✅ Default users seeded.');
    }

    dbReady = true;
    console.log('✅ Database fully initialized and ready.');
  } catch (err) {
    console.error('❌ Database initialization failed:', err.message);
    console.error('');
    console.error('⚠️  Continuing in fallback mode. HMS features will still work with local demo data.');
    console.error('   If you want full MySQL persistence, update the DB_CONFIG password in server/index.js.');
    console.error('');
  }
}

function requireDB(req, res, next) {
  next();
}

// ═══════════════════════════════════════════════════════════════
// AUTH ROUTES
// ═══════════════════════════════════════════════════════════════

app.post('/api/login', requireDB, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (dbReady && pool) {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
      if (rows.length > 0) {
        return res.json(safeUser(rows[0]));
      }
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = fallbackUsers.find((item) => item.email === email && item.password === password);
    if (user) {
      return res.json(safeUser(user));
    }
    return res.status(401).json({ error: 'Invalid email or password.' });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/find', requireDB, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (dbReady && pool) {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
      return res.json(rows.length > 0 ? rows[0] : null);
    }
    const user = fallbackUsers.find((item) => item.email === email && item.password === password);
    return res.json(user || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// USERS / DOCTORS ROUTES
// ═══════════════════════════════════════════════════════════════

app.get('/api/users', requireDB, async (req, res) => {
  try {
    if (dbReady && pool) {
      const [rows] = await pool.query('SELECT * FROM users');
      return res.json(rows);
    }
    return res.json(fallbackUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/doctors', requireDB, async (req, res) => {
  try {
    if (dbReady && pool) {
      const [rows] = await pool.query("SELECT * FROM users WHERE role = 'doctor'");
      return res.json(rows);
    }
    return res.json(fallbackUsers.filter((user) => user.role === 'doctor'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', requireDB, async (req, res) => {
  try {
    const user = req.body;
    if (dbReady && pool) {
      await pool.query(
        'INSERT INTO users (id, role, name, email, password, specialization, phone, availability) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [user.id, user.role, user.name, user.email, user.password, user.specialization || null, user.phone || null, user.availability || null]
      );
      return res.json(user);
    }
    fallbackUsers.push(user);
    return res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', requireDB, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, specialization, phone, availability, password } = req.body;
    if (dbReady && pool) {
      if (password) {
        await pool.query(
          'UPDATE users SET name=?, email=?, specialization=?, phone=?, availability=?, password=? WHERE id=?',
          [name, email, specialization, phone, availability, password, id]
        );
      } else {
        await pool.query(
          'UPDATE users SET name=?, email=?, specialization=?, phone=?, availability=? WHERE id=?',
          [name, email, specialization, phone, availability, id]
        );
      }
      return res.json({ success: true });
    }

    const existing = fallbackUsers.find((user) => user.id === id);
    if (existing) {
      Object.assign(existing, { name, email, specialization, phone, availability, ...(password ? { password } : {}) });
    }
    return res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:id', requireDB, async (req, res) => {
  try {
    const { id } = req.params;
    if (dbReady && pool) {
      await pool.query('DELETE FROM users WHERE id=?', [id]);
      return res.json({ success: true });
    }
    const index = fallbackUsers.findIndex((user) => user.id === id);
    if (index >= 0) fallbackUsers.splice(index, 1);
    return res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// APPOINTMENTS ROUTES
// ═══════════════════════════════════════════════════════════════

app.get('/api/appointments', requireDB, async (req, res) => {
  try {
    if (dbReady && pool) {
      const [rows] = await pool.query('SELECT *, DATE_FORMAT(date, "%Y-%m-%d") as date FROM appointments ORDER BY createdAt DESC');
      return res.json(rows);
    }
    return res.json(fallbackAppointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/appointments', requireDB, async (req, res) => {
  try {
    const appt = req.body;
    if (dbReady && pool) {
      await pool.query(
        'INSERT INTO appointments (id, patientName, phone, email, doctorId, doctorName, date, timeSlot, reason, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [appt.id, appt.patientName, appt.phone, appt.email || null, appt.doctorId, appt.doctorName, appt.date, appt.timeSlot, appt.reason || null, appt.status, appt.createdAt]
      );
      return res.json(appt);
    }
    fallbackAppointments.unshift(appt);
    return res.json(appt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/appointments/:id', requireDB, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (dbReady && pool) {
      await pool.query('UPDATE appointments SET status=? WHERE id=?', [status, id]);
      return res.json({ success: true });
    }
    const existing = fallbackAppointments.find((appt) => appt.id === id);
    if (existing) existing.status = status;
    return res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/appointments/:id', requireDB, async (req, res) => {
  try {
    const { id } = req.params;
    if (dbReady && pool) {
      await pool.query('DELETE FROM appointments WHERE id=?', [id]);
      return res.json({ success: true });
    }
    const index = fallbackAppointments.findIndex((appt) => appt.id === id);
    if (index >= 0) fallbackAppointments.splice(index, 1);
    return res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/appointments/check-slot', requireDB, async (req, res) => {
  try {
    const { doctorId, date, timeSlot } = req.body;
    if (dbReady && pool) {
      const [rows] = await pool.query('SELECT id FROM appointments WHERE doctorId=? AND date=? AND timeSlot=? AND status != "Rejected"', [doctorId, date, timeSlot]);
      return res.json({ booked: rows.length > 0 });
    }
    const booked = fallbackAppointments.some((appt) => appt.doctorId === doctorId && appt.date === date && appt.timeSlot === timeSlot && appt.status !== 'Rejected');
    return res.json({ booked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, async () => {
  console.log(`\n🚀 Server started on http://localhost:${PORT}`);
  console.log('🔄 Connecting to MySQL database...\n');
  await initDatabase();
  console.log(`\n✅ All routes active. Open http://localhost:${PORT} to verify.\n`);
});
