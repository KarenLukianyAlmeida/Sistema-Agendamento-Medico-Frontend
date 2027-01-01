import { Outlet } from 'react-router-dom';
import styles from './LayoutPublico.module.css';

// Layout fixo das rotas públicas: cabeçalho e rodapé mantêm-se,
// e <Outlet /> troca apenas o conteúdo da rota ativa.
export default function LayoutPublico() {
  const anoAtual = new Date().getFullYear();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={`${styles.container}`}>
          <a href="/index.html" className={styles.brand}>
            HealthConnect
          </a>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.container}>
          <Outlet />
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <p>© {anoAtual} HealthConnect — Sistema de Agendamento Médico</p>
        </div>
      </footer>
    </div>
  );
}