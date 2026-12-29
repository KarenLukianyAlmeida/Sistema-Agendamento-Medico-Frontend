import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import RotaProtegida from './components/RotaProtegida';
import { SessaoProvider } from './sessao/SessaoContext';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ConsultasPage } from './pages/ConsultasPage';
import './styles/auth.css';

function PlaceholderArea({ titulo, descricao }) {
  return (
    <main className="auth-main">
      <section className="auth-card">
        <h1 className="auth-title">{titulo}</h1>
        <p className="auth-subtitle">{descricao}</p>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <SessaoProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/consultas"
            element={
              <RotaProtegida>
                <ConsultasPage />
              </RotaProtegida>
            }
          />

          <Route
            path="/admin"
            element={
              <RotaProtegida rolesPermitidas={['ADMIN']}>
                <PlaceholderArea
                  titulo="Painel Admin"
                  descricao="Gestão de utilizadores, médicos e agendas."
                />
              </RotaProtegida>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </HashRouter>
    </SessaoProvider>
  );
}