require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const {
  calculatePayableFee,
  getTodayMidnightUTC,
} = require('./utils/constants');

const DOCTORS_SEED = [
  {
    name: 'Dr. Meera Deshmukh',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'General Medicine',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Ananya Nair',
    specialization: 'Dermatology',
    consultationFee: 650,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Orthopaedics',
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavya Iyer',
    specialization: 'Paediatrics',
    consultationFee: 550,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikramaditya Rao',
    specialization: 'Neurology',
    consultationFee: 1200,
    isAvailable: false, // At least one doctor unavailable as required in Task 4
  },
];

const addDaysUTC = (baseDate, days) => {
  const d = new Date(baseDate.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  return d;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('[SEED] Clearing existing MediSlot collections...');
    await Promise.all([
      Appointment.deleteMany({}),
      Doctor.deleteMany({}),
      User.deleteMany({}),
    ]);

    // 1. Seed Doctors (6 total, including 1 unavailable)
    const doctors = await Doctor.insertMany(DOCTORS_SEED);
    console.log(`[SEED] Inserted ${doctors.length} doctors (1 marked unavailable).`);

    // 2. Seed Demo Users (Patient + Doctor + Admin)
    // Note: The doctor account is seeded directly in MongoDB with role: 'doctor'
    // because POST /api/v1/auth/register strictly forces role: 'patient'.
    const [patientHash, doctorHash, adminHash] = await Promise.all([
      bcrypt.hash('Patient@123', 10),
      bcrypt.hash('Doctor@123', 10),
      bcrypt.hash('Admin@123', 10),
    ]);

    const [patient, doctorUser, adminUser] = await User.insertMany([
      {
        name: 'Hitansh Parikh',
        email: 'patient@medislot.in',
        password: patientHash,
        phone: '7862060027',
        role: 'patient',
      },
      {
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.in',
        password: doctorHash,
        phone: '9825011223',
        role: 'doctor',
      },
      {
        name: 'Clinic Administrator',
        email: 'admin@medislot.in',
        password: adminHash,
        phone: '9900112233',
        role: 'admin',
      },
    ]);

    console.log(
      `[SEED] Created users: ${patient.email} (patient), ${doctorUser.email} (doctor), ${adminUser.email} (admin)`
    );

    // 3. Seed Sample Appointments showcasing all statuses and both visit types
    const today = getTodayMidnightUTC();
    const sampleAppointments = [
      {
        appointmentNo: 'MS20261208001',
        patientId: patient._id,
        doctorId: doctors[0]._id, // Dr. Meera Deshmukh - Cardiology (₹800)
        date: addDaysUTC(today, 2),
        timeSlot: '09:30',
        visitType: 'in-person',
        fee: calculatePayableFee(doctors[0].consultationFee, 'in-person'),
        status: 'booked',
      },
      {
        appointmentNo: 'MS20261208002',
        patientId: patient._id,
        doctorId: doctors[1]._id, // Dr. Aarav Mehta - General Medicine (₹500 -> ₹400 video)
        date: addDaysUTC(today, 1),
        timeSlot: '11:00',
        visitType: 'video',
        fee: calculatePayableFee(doctors[1].consultationFee, 'video'),
        status: 'booked',
      },
      {
        appointmentNo: 'MS20261208003',
        patientId: patient._id,
        doctorId: doctors[2]._id, // Dr. Ananya Nair - Dermatology (₹650 -> ₹520 video)
        date: today,
        timeSlot: '10:00',
        visitType: 'video',
        fee: calculatePayableFee(doctors[2].consultationFee, 'video'),
        status: 'checked-in',
      },
      {
        appointmentNo: 'MS20261208004',
        patientId: patient._id,
        doctorId: doctors[3]._id, // Dr. Rohan Kulkarni - Orthopaedics (₹900)
        date: today,
        timeSlot: '10:30',
        visitType: 'in-person',
        fee: calculatePayableFee(doctors[3].consultationFee, 'in-person'),
        status: 'in-consultation',
      },
      {
        appointmentNo: 'MS20261208005',
        patientId: patient._id,
        doctorId: doctors[4]._id, // Dr. Kavya Iyer - Paediatrics (₹550)
        date: addDaysUTC(today, -3),
        timeSlot: '12:00',
        visitType: 'in-person',
        fee: calculatePayableFee(doctors[4].consultationFee, 'in-person'),
        status: 'completed',
      },
      {
        appointmentNo: 'MS20261208006',
        patientId: patient._id,
        doctorId: doctors[1]._id,
        date: addDaysUTC(today, -1),
        timeSlot: '12:30',
        visitType: 'video',
        fee: calculatePayableFee(doctors[1].consultationFee, 'video'),
        status: 'cancelled',
      },
    ];

    await Appointment.insertMany(sampleAppointments);
    console.log(`[SEED] Inserted ${sampleAppointments.length} sample appointments.`);
    console.log('[SEED] Done! Demo credentials:');
    console.log('       Patient -> patient@medislot.in / Patient@123');
    console.log('       Doctor  -> doctor@medislot.in  / Doctor@123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('[SEED] Error:', err);
    process.exit(1);
  }
};

seedDatabase();
