import { useEffect, useRef, useState } from 'react';
import '../../styles/datetime-picker.css';

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function fromISODate(value) {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function DatePicker({ value, onChange, label = 'Datum wählen' }) {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const selected = fromISODate(value);
  const [viewDate, setViewDate] = useState(() => selected || new Date());
  const wrapRef = useRef(null);
  const min = startOfDay(new Date());

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggleOpen = () => {
    if (!open && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      setDropUp(window.innerHeight - rect.bottom < 360 && rect.top > 360);
      setViewDate(selected || new Date());
    }
    setOpen((o) => !o);
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = toISODate(new Date());

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const pick = (date) => {
    onChange(toISODate(date));
    setOpen(false);
  };

  const displayLabel = selected
    ? selected.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : label;

  return (
    <div className="dt-picker" ref={wrapRef}>
      <button
        type="button"
        className={`dt-picker-trigger ${!selected ? 'is-placeholder' : ''}`}
        onClick={toggleOpen}
      >
        <span>{displayLabel}</span>
        <i className="ri-calendar-line" />
      </button>

      {open && (
        <div className={`dt-picker-panel ${dropUp ? 'drop-up' : ''}`}>
          <div className="dt-picker-header">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              aria-label="Vorheriger Monat"
            >
              <i className="ri-arrow-left-s-line" />
            </button>
            <span>
              {MONTHS[month]} {year}
            </span>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              aria-label="Nächster Monat"
            >
              <i className="ri-arrow-right-s-line" />
            </button>
          </div>

          <div className="dt-picker-weekdays">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div className="dt-picker-days">
            {cells.map((date, i) =>
              date ? (
                <button
                  type="button"
                  key={toISODate(date)}
                  disabled={date < min}
                  className={`dt-picker-day ${
                    selected && toISODate(date) === toISODate(selected) ? 'is-selected' : ''
                  } ${toISODate(date) === today ? 'is-today' : ''}`}
                  onClick={() => pick(date)}
                >
                  {date.getDate()}
                </button>
              ) : (
                <span key={`empty-${i}`} />
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
