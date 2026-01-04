import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow">
        <h2>Pagina niet gevonden</h2>
        <p>Deze pagina bestaat niet.</p>
        <Link to="/" className="btn ghost">
          Naar home
        </Link>
      </div>
    </section>
  );
}
