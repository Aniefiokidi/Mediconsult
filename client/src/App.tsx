import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from './pages/landing/Home';

// Auth
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForceChangePassword } from './pages/auth/ForceChangePassword';

// Layouts
import { PatientLayout } from './pages/patient/PatientLayout';
import { DoctorLayout } from './pages/doctor/DoctorLayout';
import { AdminLayout } from './pages/admin/AdminLayout';

// Protected route
import { ProtectedRoute } from './components/shared/ProtectedRoute';

// Patient pages
import { PatientDashboard } from './pages/patient/Dashboard';
import { BookConsultation } from './pages/patient/BookConsultation';
import { PatientBookings } from './pages/patient/Bookings';
import { PatientPrescriptions } from './pages/patient/Prescriptions';
import { PatientReminders } from './pages/patient/Reminders';
import { HealthStore } from './pages/patient/HealthStore';
import { PatientSubscription } from './pages/patient/Subscription';
import { PatientBlog } from './pages/patient/Blog';
import { PatientSettings } from './pages/patient/Settings';

// Doctor pages
import { DoctorDashboard } from './pages/doctor/Dashboard';
import { DoctorConsultations } from './pages/doctor/Consultations';
import { DoctorPatients } from './pages/doctor/Patients';
import { DoctorAvailability } from './pages/doctor/Availability';
import { DoctorPrescriptions } from './pages/doctor/Prescriptions';
import { DoctorEarnings } from './pages/doctor/Earnings';
import { DoctorArticles } from './pages/doctor/Articles';
import { DoctorSettings } from './pages/doctor/Settings';

// Admin pages
import { AdminDashboard } from './pages/admin/Dashboard';
import { ManageDoctors } from './pages/admin/ManageDoctors';
import { ManagePatients } from './pages/admin/ManagePatients';
import { AdminBookings } from './pages/admin/AdminBookings';
import { AdminStore } from './pages/admin/AdminStore';
import { AdminSubscriptions } from './pages/admin/AdminSubscriptions';
import { AdminBlog } from './pages/admin/AdminBlog';
import { AdminEarnings } from './pages/admin/AdminEarnings';
import { AdminSettings } from './pages/admin/AdminSettings';

const NotFound: React.FC = () => (
  <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center text-center p-8">
    <div className="text-6xl font-serif text-text-muted mb-4">404</div>
    <h1 className="text-2xl font-serif text-text-primary mb-2">Page not found</h1>
    <p className="text-text-secondary mb-6">The page you're looking for doesn't exist.</p>
    <a href="/" className="btn-primary px-6 py-2 rounded-lg">Go home</a>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/change-password" element={<ForceChangePassword />} />

        {/* Patient portal */}
        <Route
          path="/patient"
          element={
            <ProtectedRoute role="PATIENT">
              <PatientLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/patient/dashboard" replace />} />
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="book" element={<BookConsultation />} />
          <Route path="bookings" element={<PatientBookings />} />
          <Route path="prescriptions" element={<PatientPrescriptions />} />
          <Route path="reminders" element={<PatientReminders />} />
          <Route path="store" element={<HealthStore />} />
          <Route path="subscription" element={<PatientSubscription />} />
          <Route path="blog" element={<PatientBlog />} />
          <Route path="settings" element={<PatientSettings />} />
        </Route>

        {/* Doctor portal */}
        <Route
          path="/doctor"
          element={
            <ProtectedRoute role="DOCTOR">
              <DoctorLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/doctor/dashboard" replace />} />
          <Route path="dashboard" element={<DoctorDashboard />} />
          <Route path="consultations" element={<DoctorConsultations />} />
          <Route path="patients" element={<DoctorPatients />} />
          <Route path="availability" element={<DoctorAvailability />} />
          <Route path="prescriptions" element={<DoctorPrescriptions />} />
          <Route path="earnings" element={<DoctorEarnings />} />
          <Route path="articles" element={<DoctorArticles />} />
          <Route path="settings" element={<DoctorSettings />} />
        </Route>

        {/* Admin portal */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="doctors" element={<ManageDoctors />} />
          <Route path="patients" element={<ManagePatients />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="store" element={<AdminStore />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route path="blog" element={<AdminBlog />} />
          <Route path="earnings" element={<AdminEarnings />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Landing page */}
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
