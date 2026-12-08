import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

// Task 2: Lazy-loaded DoctorPanel so Vite emits a separate JS chunk downloaded only on /doctor
const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

function DoctorFallback() {
  return (
    <main className="page-container">
      <div className="loading-panel" role="status" aria-live="polite">
        <div className="spinner" />
        <div style={{ fontWeight: 600, fontSize: '16px', color: 'var(--ink-primary)' }}>
          Loading doctor tools...
        </div>
        <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
          Fetching the clinical workspace bundle on demand
        </div>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />

          <Routes>
            <Route path="/" element={<LoginPage />} />

            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookAppointmentPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-appointments"
              element={
                <ProtectedRoute>
                  <MyAppointmentsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/doctor"
              element={
                <ProtectedRoute requiredRole="doctor">
                  <Suspense fallback={<DoctorFallback />}>
                    <DoctorPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <footer className="site-footer">
            <div className="site-footer-inner">
              <span>MediSlot Multi-Speciality Clinic · Appointment Booking Platform</span>
              <span className="mono">ITUE301 · AWDF Practical Exam (Set B)</span>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
