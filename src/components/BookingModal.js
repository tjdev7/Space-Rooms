import { useEffect, useState } from 'react';
import { TIME_SLOTS, todayStr } from '../data';

export default function BookingModal({ room, bookings, onSubmit, onClose }) {
  const [form, setForm] = useState({
    date: '',
    timeSlot: TIME_SLOTS[0],
    bookedBy: localStorage.getItem('bookedBy') || '',
  });
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const availableSlots = TIME_SLOTS.filter(
    slot => !bookings.some(
      b => b.roomId === room.id && b.date === form.date && b.timeSlot === slot
    )
  );

  const errors = {};
  if (!form.date) errors.date = 'Please select a date.';
  else if (form.date < todayStr()) errors.date = 'You cannot book a room in the past.';
  if (!form.timeSlot) errors.timeSlot = 'Please choose a time slot.';
  if (!form.bookedBy.trim()) errors.bookedBy = 'Please enter your name.';

  const isValid = Object.keys(errors).length === 0;
  const showError = field => (touched[field] || submitAttempted) && errors[field];

  const handleDateChange = date => {
    const taken = bookings
      .filter(b => b.roomId === room.id && b.date === date)
      .map(b => b.timeSlot);
    const avail = TIME_SLOTS.filter(s => !taken.includes(s));
    setForm(prev => ({
      ...prev,
      date,
      timeSlot: avail.includes(prev.timeSlot) ? prev.timeSlot : (avail[0] || ''),
    }));
    setTouched(t => ({ ...t, date: true }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!isValid) return;
    onSubmit({
      roomId: room.id,
      date: form.date,
      timeSlot: form.timeSlot,
      bookedBy: form.bookedBy.trim(),
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h2 id="modal-title">Book {room.name}</h2>
        <p>Capacity: {room.capacity}</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="booking-date">Date:</label>
            <input
              id="booking-date"
              type="date"
              value={form.date}
              min={todayStr()}
              onChange={e => handleDateChange(e.target.value)}
              onBlur={() => setTouched(t => ({ ...t, date: true }))}
              aria-invalid={!!showError('date')}
            />
            {showError('date') && <p className="field-error">{errors.date}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="booking-time">Time Slot:</label>
            {availableSlots.length === 0 ? (
              <p className="field-error">No time slots available for this date.</p>
            ) : (
              <select
                id="booking-time"
                value={form.timeSlot}
                onChange={e => {
                  setForm({ ...form, timeSlot: e.target.value });
                  setTouched(t => ({ ...t, timeSlot: true }));
                }}
                aria-invalid={!!showError('timeSlot')}
              >
                {availableSlots.map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="booking-name">Your Name:</label>
            <input
              id="booking-name"
              type="text"
              value={form.bookedBy}
              placeholder="Enter your name"
              onChange={e => setForm({ ...form, bookedBy: e.target.value })}
              onBlur={() => setTouched(t => ({ ...t, bookedBy: true }))}
              aria-invalid={!!showError('bookedBy')}
            />
            {showError('bookedBy') && <p className="field-error">{errors.bookedBy}</p>}
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit" disabled={!isValid}>Confirm Booking</button>
          </div>
        </form>
      </div>
    </div>
  );
}