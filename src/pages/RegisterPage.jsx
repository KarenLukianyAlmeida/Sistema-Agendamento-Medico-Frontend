import { Link } from 'react-router-dom';

export function RegisterPage() {
  return (
    <main>
      <h1>Register</h1>
      <p>This page is a placeholder.</p>
      <nav aria-label="Page navigation">
        <Link to="/login">Login</Link>
        {' | '}
        <a href="./index.html">Home</a>
      </nav>
    </main>
  );
}
