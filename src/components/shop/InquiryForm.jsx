import { useState } from 'react';
import { PRODUCTS, CONTACT } from '../../data/content.js';
import { sanitizePhone } from '../../lib/phone.js';

const EMPTY = { firstName: '', lastName: '', email: '', phone: '', company: '', message: '' };

export default function InquiryForm() {
  const [fields, setFields] = useState(EMPTY);
  const [selected, setSelected] = useState([]);
  const [sent, setSent] = useState(false);
  const [sentVia, setSentVia] = useState('server');
  const [sending, setSending] = useState(false);

  const update = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }));
  const updatePhone = (e) => setFields((f) => ({ ...f, phone: sanitizePhone(e.target.value) }));

  const toggleProduct = (name) => {
    setSelected((s) => (s.includes(name) ? s.filter((p) => p !== name) : [...s, name]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, products: selected }),
      });
      if (!res.ok) throw new Error('Request failed');
      setSentVia('server');
      setSent(true);
      setFields(EMPTY);
      setSelected([]);
    } catch {
      const lines = [
        `Name: ${fields.firstName} ${fields.lastName}`,
        `E-Mail: ${fields.email}`,
        fields.phone && `Telefon: ${fields.phone}`,
        fields.company && `Firma: ${fields.company}`,
        selected.length > 0 && `Interessiert an: ${selected.join(', ')}`,
        '',
        fields.message,
      ].filter(Boolean);

      const mailHref = `${CONTACT.mailHref.split('?')[0]}?subject=${encodeURIComponent(
        'Produktanfrage',
      )}&body=${encodeURIComponent(lines.join('\n'))}`;

      window.location.href = mailHref;
      setSentVia('mailto');
      setSent(true);
      setFields(EMPTY);
      setSelected([]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="inquiry-form reveal">
      {sent ? (
        <div className="inquiry-success">
          <i className="ri-checkbox-circle-fill" />
          <h4>{sentVia === 'server' ? 'Anfrage erfolgreich gesendet' : 'Anfrage bereit zum Versand'}</h4>
          <p>
            {sentVia === 'server'
              ? 'Ihre Anfrage wurde direkt an uns übermittelt. Wir melden uns zeitnah mit einem individuellen Angebot.'
              : `Ihr E-Mail-Programm öffnet sich mit der ausgefüllten Anfrage an ${CONTACT.email}.`}
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setSent(false)}>
            Neue Anfrage stellen
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="inquiry-grid">
            <label>
              Vorname
              <input type="text" required value={fields.firstName} onChange={update('firstName')} />
            </label>
            <label>
              Nachname
              <input type="text" required value={fields.lastName} onChange={update('lastName')} />
            </label>
            <label>
              E-Mail
              <input type="email" required value={fields.email} onChange={update('email')} />
            </label>
            <label>
              Telefon
              <input type="tel" inputMode="tel" value={fields.phone} onChange={updatePhone} />
            </label>
            <label className="inquiry-full">
              Firma
              <input type="text" value={fields.company} onChange={update('company')} />
            </label>
          </div>

          <div className="inquiry-products">
            <span className="inquiry-label">Interessiert an</span>
            <div className="inquiry-checkboxes">
              {PRODUCTS.map((p) => (
                <label key={p.slug} className="inquiry-checkbox">
                  <input
                    type="checkbox"
                    checked={selected.includes(p.name)}
                    onChange={() => toggleProduct(p.name)}
                  />
                  {p.name}
                </label>
              ))}
            </div>
          </div>

          <label className="inquiry-full">
            Nachricht
            <textarea rows="4" value={fields.message} onChange={update('message')} />
          </label>

          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? 'Wird gesendet…' : 'Anfrage senden'}
          </button>
        </form>
      )}
    </div>
  );
}
