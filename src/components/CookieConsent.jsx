import { useEffect, useState } from 'react';
import { getStoredConsent, storeConsent, applyConsent } from '../lib/consent.js';
import '../styles/cookie-consent.css';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = getStoredConsent();
    if (stored === 'accepted') {
      applyConsent(true);
    } else if (stored !== 'declined') {
      setVisible(true);
    }

    const handleReopen = () => setVisible(true);
    window.addEventListener('open-cookie-settings', handleReopen);
    return () => window.removeEventListener('open-cookie-settings', handleReopen);
  }, []);

  const handleChoice = (accepted) => {
    storeConsent(accepted ? 'accepted' : 'declined');
    applyConsent(accepted);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-consent" role="dialog" aria-label="Cookie-Einstellungen">
      <p>
        Wir verwenden Cookies von Google Ads, um die Wirksamkeit unserer Werbung zu messen. Mit
        „Akzeptieren" stimmen Sie dieser Verarbeitung zu. Mehr dazu in unserer{' '}
        <a href="/datenschutz">Datenschutzerklärung</a>.
      </p>
      <div className="cookie-consent-actions">
        <button type="button" className="btn btn-ghost-light" onClick={() => handleChoice(false)}>
          Ablehnen
        </button>
        <button type="button" className="btn btn-primary" onClick={() => handleChoice(true)}>
          Akzeptieren
        </button>
      </div>
    </div>
  );
}
