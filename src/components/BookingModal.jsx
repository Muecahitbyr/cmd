import { useEffect, useRef, useState } from 'react';
import { DETAILED_SERVICES, CONTACT } from '../data/content.js';
import { useBookingModal } from '../context/BookingModalContext.jsx';
import { getLenis } from '../lib/smoothScroll.js';
import { sanitizePhone } from '../lib/phone.js';
import DatePicker from './ui/DatePicker.jsx';
import TimePicker from './ui/TimePicker.jsx';
import '../styles/booking-modal.css';

const EMPTY = { name: '', email: '', phone: '', service: '', date: '', time: '', message: '' };
const MAX_MESSAGE = 500;

export default function BookingModal() {
  const { isOpen, presetService, closeBooking } = useBookingModal();
  const [fields, setFields] = useState(EMPTY);
  const [sent, setSent] = useState(false);
  const [sentVia, setSentVia] = useState('server');
  const [sending, setSending] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setFields((f) => ({ ...EMPTY, service: presetService || f.service }));
      setSent(false);
    }
  }, [isOpen, presetService]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeBooking();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const lenis = getLenis();
    lenis?.stop();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      lenis?.start();
    };
  }, [isOpen, closeBooking]);

  if (!isOpen) return null;

  const update = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }));
  const updateDate = (key) => (value) => setFields((f) => ({ ...f, [key]: value }));
  const updatePhone = (e) => setFields((f) => ({ ...f, phone: sanitizePhone(e.target.value) }));

  const canSubmit =
    fields.name && fields.email && fields.phone && fields.service && fields.date && fields.time;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);

    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      if (!res.ok) throw new Error('Request failed');
      setSentVia('server');
      setSent(true);
    } catch {
      const lines = [
        `Name: ${fields.name}`,
        `E-Mail: ${fields.email}`,
        `Telefon: ${fields.phone}`,
        fields.service && `Dienstleistung: ${fields.service}`,
        fields.date && `Wunschdatum: ${fields.date}`,
        fields.time && `Uhrzeit: ${fields.time}`,
        '',
        fields.message,
      ].filter(Boolean);

      const mailHref = `${CONTACT.mailHref.split('?')[0]}?subject=${encodeURIComponent(
        'Terminanfrage',
      )}&body=${encodeURIComponent(lines.join('\n'))}`;

      window.location.href = mailHref;
      setSentVia('mailto');
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="booking-backdrop" onClick={closeBooking}>
      <div
        className="booking-panel"
        ref={panelRef}
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
      >
        <div className="booking-header">
          <h3>Termin buchen</h3>
          <button type="button" className="booking-close" onClick={closeBooking} aria-label="Schließen">
            <i className="ri-close-line" />
          </button>
        </div>

        {sent ? (
          <div className="booking-success">
            <i className="ri-checkbox-circle-fill" />
            <h4>{sentVia === 'server' ? 'Anfrage erfolgreich gesendet' : 'Anfrage bereit zum Versand'}</h4>
            <p>
              {sentVia === 'server'
                ? 'Ihre Terminanfrage wurde direkt an uns übermittelt. Wir melden uns zeitnah bei Ihnen.'
                : `Ihr E-Mail-Programm öffnet sich mit der ausgefüllten Terminanfrage an ${CONTACT.email}.`}
            </p>
            <button type="button" className="btn btn-primary" onClick={closeBooking}>
              Schließen
            </button>
          </div>
        ) : (
          <form className="booking-form" onSubmit={handleSubmit}>
            <label>
              <span className="booking-label-text">Name <span>*</span></span>
              <input type="text" required placeholder="Ihr Name" value={fields.name} onChange={update('name')} />
            </label>

            <label>
              <span className="booking-label-text">E-Mail <span>*</span></span>
              <input
                type="email"
                required
                placeholder="ihre.email@beispiel.de"
                value={fields.email}
                onChange={update('email')}
              />
            </label>

            <label>
              <span className="booking-label-text">Telefon <span>*</span></span>
              <input
                type="tel"
                required
                inputMode="tel"
                placeholder="+49 123 456789"
                value={fields.phone}
                onChange={updatePhone}
              />
            </label>

            <label>
              <span className="booking-label-text">Dienstleistung <span>*</span></span>
              <select required value={fields.service} onChange={update('service')}>
                <option value="" disabled>
                  Bitte wählen
                </option>
                {DETAILED_SERVICES.map((s) => (
                  <option key={s.number} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value="Sonstiges">Sonstiges</option>
              </select>
            </label>

            <div className="booking-row">
              <label>
                <span className="booking-label-text">Wunschdatum <span>*</span></span>
                <DatePicker value={fields.date} onChange={updateDate('date')} />
              </label>
              <label>
                <span className="booking-label-text">Uhrzeit <span>*</span></span>
                <TimePicker value={fields.time} onChange={updateDate('time')} />
              </label>
            </div>

            <label>
              Nachricht
              <textarea
                rows="4"
                maxLength={MAX_MESSAGE}
                placeholder="Zusätzliche Informationen (max. 500 Zeichen)"
                value={fields.message}
                onChange={update('message')}
              />
              <span className="booking-counter">
                {fields.message.length}/{MAX_MESSAGE} Zeichen
              </span>
            </label>

            <button
              type="submit"
              className="btn btn-primary booking-submit"
              disabled={sending || !canSubmit}
            >
              {sending ? 'Wird gesendet…' : 'Termin anfragen'} <i className="ri-send-plane-fill" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
