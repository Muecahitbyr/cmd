import { useEffect, useState } from 'react';
import { getStoredConsent, storeConsent, applyConsent } from '../lib/consent.js';
import '../styles/cookie-consent.css';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const stored = getStoredConsent();
    if (stored === 'accepted') {
      applyConsent(true);
    } else if (stored !== 'declined') {
      setVisible(true);
    }

    const handleReopen = () => {
      setClosing(false);
      setVisible(true);
    };
    window.addEventListener('open-cookie-settings', handleReopen);
    return () => window.removeEventListener('open-cookie-settings', handleReopen);
  }, []);

  const handleChoice = (accepted) => {
    storeConsent(accepted ? 'accepted' : 'declined');
    applyConsent(accepted);
    setClosing(true);
    setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 320);
  };

  if (!visible) return null;

  return (
    <div className={`cookie-consent-wrap ${closing ? 'is-closing' : ''}`}>
      <div className="cookie-consent" role="dialog" aria-label="Cookie-Einstellungen">
        <div className="cookie-consent-icon">
          <i className="ri-shield-check-line" />
        </div>
        <div className="cookie-consent-body">
          <h3>Diese Website verwendet Cookies</h3>
          <p>
            Wir nutzen Cookies von Google Ads, um die Wirksamkeit unserer Werbung zu messen. Mit
            „Akzeptieren“ stimmen Sie dieser Verarbeitung zu. Schriften (Google Fonts) sind bei
            uns lokal eingebunden und laden unabhängig von Ihrer Cookie-Wahl, ohne Verbindung zu
            Google-Servern. Mehr dazu in unserer{' '}
            <a href="/datenschutz">Datenschutzerklärung</a>.
          </p>
          <div className="cookie-consent-actions">
            <button type="button" className="btn btn-ghost" onClick={() => handleChoice(false)}>
              Ablehnen
            </button>
            <button type="button" className="btn btn-primary" onClick={() => handleChoice(true)}>
              Akzeptieren
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
