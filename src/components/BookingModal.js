import { useEffect, useState } from 'react';
import { TIME_SLOTS, todayStr, getRecurringDates } from '../data';

export default function BookingModal({ room, booking, bookings, onSubmit, onClose }) {
  const isEditing = Boolean(booking);

  const [form, setForm] = useState({
    date: booking?.date || '',
    timeSlot: booking?.timeSlot || TIME_SLOTS[0],
    bookedBy: booking?.bookedBy || localStorage.getItem('bookedBy') || '',
    repeatWeeks: 1,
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
      b =>
        b.id !== booking?.id &&
        b.roomId === room.id &&
        b.date === form.date &&
        b.timeSlot === slot
    )
  );

  const recurringDates = !isEditing
    ? getRecurringDates(form.date || todayStr(), Number(form.repeatWeeks) || 1)
    : [form.date];

  const conflictDates = form.date
    ? recurringDates.filter(d =>
        bookings.some(
          b =>
            b.id !== booking?.id &&
            b.roomId === room.id &&
            b.date === d &&
            b.timeSlot === form.timeSlot
        )
      )
    : [];

  const errors = {};
  if (!form.date) errors.date = 'Please select a date.';
  else if (form.date < todayStr()) errors.date = 'You cannot book a room in the past.';
  if (!form.timeSlot) errors.timeSlot = 'Please choose a time slot.';
  else if (form.date && availableSlots.length > 0 && !availableSlots.includes(form.timeSlot)) {
    errors.timeSlot = 'That slot is already booked. Choose another.';
  }
  if (conflictDates.length > 0) {
    errors.repeat = `Conflicts on: ${conflictDates.join(', ')}. Choose another slot or fewer weeks.`;
  }
  if (!form.bookedBy.trim()) errors.bookedBy = 'Please enter your name.';

  const isValid = Object.keys(errors).length === 0;
  const showError = field => (touched[field] || submitAttempted) && errors[field];

  const handleDateChange = date => {
    const taken = bookings
      .filter(b => b.id !== booking?.id && b.roomId === room.id && b.date === date)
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

    if (isEditing) {
      onSubmit({
        id: booking.id,
        roomId: room.id,
        date: form.date,
        timeSlot: form.timeSlot,
        bookedBy: form.bookedBy.trim(),
      });
    } else {
      const dates = getRecurringDates(form.date, Number(form.repeatWeeks) || 1);
      onSubmit({
        roomId: room.id,
        dates,
        timeSlot: form.timeSlot,
        bookedBy: form.bookedBy.trim(),
      });
    }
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
        <h2 id="modal-title">
          {isEditing ? `Edit booking — ${room.name}` : `Book ${room.name}`}
        </h2>
        <p>Capacity: {room.capacity}</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="booking-date">Date:</label>
            <input
              id="booking-date"
              type="date"
              value={form.date}
              min={isEditing ? undefined : todayStr()}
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
            {showError('timeSlot') && <p className="field-error">{errors.timeSlot}</p>}
          </div>

          {!isEditing && (
            <div className="form-group">
              <label htmlFor="booking-repeat">Repeat weekly:</label>
              <select
                id="booking-repeat"
                value={form.repeatWeeks}
                onChange={e => {
                  setForm({ ...form, repeatWeeks: Number(e.target.value) });
                  setTouched(t => ({ ...t, repeat: true }));
                }}
              >
                <option value={1}>Does not repeat</option>
                <option value={2}>Weekly for 2 weeks</option>
                <option value={3}>Weekly for 3 weeks</option>
                <option value={4}>Weekly for 4 weeks</option>
              </select>
              {Number(form.repeatWeeks) > 1 && form.date && conflictDates.length === 0 && (
                <p className="field-hint">Will book: {recurringDates.join(', ')}</p>
              )}
              {errors.repeat && <p className="field-error">{errors.repeat}</p>}
            </div>
          )}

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
            <button type="submit" disabled={!isValid}>
              {isEditing ? 'Save Changes' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}