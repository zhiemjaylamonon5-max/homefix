import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SetupNotice } from './components/SetupNotice';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SeasonalBackdrop } from './components/SeasonalBackdrop';
import { LocationPickerModal } from './components/LocationPickerModal';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { TechnicianDirectoryPage } from './pages/TechnicianDirectoryPage';
import { TechnicianProfilePage } from './pages/TechnicianProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardRedirect } from './pages/DashboardRedirect';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { TechnicianDashboard } from './pages/TechnicianDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { BookingDetailsPage } from './pages/BookingDetailsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ProfilePage } from './pages/ProfilePage';

function PasswordRecoveryWatcher() {
  const { isPasswordRecovery } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPasswordRecovery && location.pathname !== '/reset-password') {
      navigate('/reset-password', { replace: true });
    }
  }, [isPasswordRecovery, location.pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <PasswordRecoveryWatcher />
              <div className="min-h-screen flex flex-col bg-[var(--hf-bg)] text-[var(--hf-text)] relative overflow-x-clip">
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed inset-0 z-0"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 12% 14%, var(--hf-glow-1), transparent 44%), radial-gradient(circle at 88% 82%, var(--hf-glow-2), transparent 44%)',
                  }}
                />
                <SeasonalBackdrop />
                <SetupNotice />
                <Navbar />
                <main className="flex-1 relative z-10">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/services" element={<ServicesPage />} />
                    <Route path="/technicians" element={<TechnicianDirectoryPage />} />
                    <Route path="/technicians/:id" element={<TechnicianProfilePage />} />
                    <Route path="/reviews" element={<ReviewsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />

                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <DashboardRedirect />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/customer"
                      element={
                        <ProtectedRoute allowedRoles={['customer', 'admin']}>
                          <CustomerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/technician"
                      element={
                        <ProtectedRoute allowedRoles={['technician', 'admin']}>
                          <TechnicianDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/bookings/:id"
                      element={
                        <ProtectedRoute>
                          <BookingDetailsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/payments"
                      element={
                        <ProtectedRoute>
                          <PaymentsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
                <Footer />
                <LocationPickerModal />
                <OfflineIndicator />
              </div>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
