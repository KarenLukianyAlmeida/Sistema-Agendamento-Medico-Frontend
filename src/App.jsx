import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import RotaProtegida from './components/RotaProtegida';
import { SessaoProvider } from './context/SessaoContext';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { PacienteConsultasPage } from './pages/PacienteConsultasPage';
import { ContaPage } from './pages/ContaPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import './styles/auth.css';

export default function App() {
  return (
    <SessaoProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Área exclusiva do paciente */}
          /<Route
            path="/minhas-consultas"
            element={
              <RotaProtegida rolesPermitidas={['PATIENT']}>
                <PacienteConsultasPage />
              </RotaProtegida>
            }
          />

          <Route
            path="/conta"
            element={
              <RotaProtegida rolesPermitidas={['PATIENT', 'ADMIN']}>
                <ContaPage />
              </RotaProtegida>
            }
          />

          {/* Dashboard administrativo */}
          <Route
            path="/admin"
            element={
              <RotaProtegida rolesPermitidas={['ADMIN']}>
                <AdminDashboardPage />
              </RotaProtegida>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </HashRouter>
    </SessaoProvider>
  );
}