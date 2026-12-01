import { Link } from 'react-router-dom';

export function LoginPage() {
  return (
    <main>
      <h1>Login</h1>
      <p>This page is a placeholder.</p>
      <nav aria-label="Page navigation">
        <Link to="/register">Register</Link>
        {' | '}
        <a href="./index.html">Home</a>
      </nav>
    </main>
  );
}
