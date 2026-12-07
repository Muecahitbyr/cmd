import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/legal.css';

export default function NotFound() {
  useEffect(() => {
    document.title = 'Seite nicht gefunden | CMD Industrielle Reinigung';
  }, []);

  return (
    <main className="legal-page">
      <div className="container legal-container">
        <h1>Seite nicht gefunden</h1>
        <p>Die aufgerufene Seite existiert nicht oder wurde verschoben.</p>
        <p>
          <Link to="/">Zurück zur Startseite</Link>
        </p>
      </div>
    </main>
  );
}
