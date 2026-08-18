CREATE DATABASE IF NOT EXISTS bhagwant_hospital;
USE bhagwant_hospital;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  role VARCHAR(20) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(100) NOT NULL,
  specialization VARCHAR(100),
  phone VARCHAR(20),
  availability VARCHAR(100)
);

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
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (doctorId) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert Default Admin and Doctors if they do not exist
INSERT IGNORE INTO users (id, role, name, email, password, specialization, phone, availability) VALUES 
('user_admin_1', 'admin', 'Admin', 'admin@bhagwant.com', 'admin123', NULL, NULL, NULL),
('user_doctor_amit', 'doctor', 'Dr. Amit D. Padwal', 'amit@bhagwant.com', 'doctor123', 'Neurosurgeon', '7057993990', 'Mon–Sat, 9 AM – 5 PM'),
('user_doctor_sumit', 'doctor', 'Dr. Sumit D. Padwal', 'sumit@bhagwant.com', 'doctor123', 'Orthopaedic Surgeon', '7720858586', 'Mon–Sat, 10 AM – 6 PM');
