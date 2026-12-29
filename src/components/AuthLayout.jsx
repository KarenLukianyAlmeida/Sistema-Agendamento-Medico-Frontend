export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <div className="auth-header-inner">
          <a href="./index.html" className="auth-brand">
            HealthConnect
          </a>
        </div>
      </header>

      <main className="auth-main">
        <a href="./index.html" className="auth-back-link">
          ← Back to home
        </a>

        <section className="auth-card" aria-labelledby="auth-heading">
          <h1 id="auth-heading" className="auth-title">
            {title}
          </h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}

          {children}

          {footer && <div className="auth-card-footer">{footer}</div>}
        </section>
      </main>

      <footer className="auth-footer">
        <div className="auth-footer-inner">
          <p>© 2026 HealthConnect. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}