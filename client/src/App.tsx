import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthGuard, GuestOnlyGuard } from './components/Auth/AuthGuard';
import { AuthProvider } from './context/AuthContext';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestOnlyGuard>
                <LoginPage />
              </GuestOnlyGuard>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnlyGuard>
                <RegisterPage />
              </GuestOnlyGuard>
            }
          />
          <Route
            path="/dashboard"
            element={
              <AuthGuard>
                <DashboardPage />
              </AuthGuard>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
