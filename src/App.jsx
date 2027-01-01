import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SessaoProvider } from './context/SessaoProvider';
import LayoutPublico from './layouts/LayoutPublico';
import { LoginPage } from './pages/LoginPage';
import './styles/reset.css';
import './styles/tokens.css';

export default function App() {
  return (
    <SessaoProvider>
      <HashRouter>
        <Routes>
          <Route element={<LayoutPublico />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<p>Registo em breve</p>} />
          </Route>

          {/* Placeholders temporários até o Marco 2 */}
          <Route path="/minhas-consultas" element={<p>Paciente</p>} />
          <Route path="/medico" element={<p>Médico</p>} />
          <Route path="/admin" element={<p>Admin</p>} />

          {/* Redirecionamento declarativo de fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </HashRouter>
    </SessaoProvider>
  );
}