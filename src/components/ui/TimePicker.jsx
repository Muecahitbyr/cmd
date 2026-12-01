import { useEffect, useRef, useState } from 'react';
import '../../styles/datetime-picker.css';

function buildSlots(start, end, step) {
  const slots = [];
  let [h, m] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  while (h < endH || (h === endH && m <= endM)) {
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    m += step;
    if (m >= 60) {
      m -= 60;
      h += 1;
    }
  }
  return slots;
}

export default function TimePicker({
  value,
  onChange,
  label = 'Uhrzeit wählen',
  start = '07:00',
  end = '19:00',
  step = 30,
}) {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const wrapRef = useRef(null);
  const slots = buildSlots(start, end, step);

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
      setDropUp(window.innerHeight - rect.bottom < 280 && rect.top > 280);
    }
    setOpen((o) => !o);
  };

  const pick = (slot) => {
    onChange(slot);
    setOpen(false);
  };

  return (
    <div className="dt-picker" ref={wrapRef}>
      <button
        type="button"
        className={`dt-picker-trigger ${!value ? 'is-placeholder' : ''}`}
        onClick={toggleOpen}
      >
        <span>{value || label}</span>
        <i className="ri-time-line" />
      </button>

      {open && (
        <div className={`dt-picker-panel dt-picker-panel-time ${dropUp ? 'drop-up' : ''}`}>
          <div className="dt-picker-time-list">
            {slots.map((slot) => (
              <button
                type="button"
                key={slot}
                className={`dt-picker-time-option ${value === slot ? 'is-selected' : ''}`}
                onClick={() => pick(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
