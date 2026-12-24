
import React, { useState, useEffect } from 'react';
import './App.css';

const initialRooms = [
  { id: 1, name: 'Conference Hall', capacity: 20, image: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=400&h=200&fit=crop' },
  { id: 2, name: 'Meeting Room', capacity: 6, image: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?w=400&h=200&fit=crop' },
  { id: 3, name: 'Game Room', capacity: 8, image: 'https://images.unsplash.com/photo-1614005958937-82bcc9316a5b?q=80&w=1031&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
  { id: 4, name: 'Engineer Hub', capacity: 12, image: 'https://plus.unsplash.com/premium_photo-1764691415779-1240207e7c51?q=80&w=871&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
];

const initialBookings = [
  { id: 1, roomId: 1, date: '2026-07-05', timeSlot: '10:00-11:00', bookedBy: 'Alice' },
  { id: 2, roomId: 2, date: '2026-07-05', timeSlot: '14:00-15:00', bookedBy: 'Bob' },
];

const TIME_SLOTS = [
  '09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00',
  '13:00-14:00', '14:00-15:00', '15:00-16:00', '16:00-17:00',
];

const todayStr = () => new Date().toISOString().split('T')[0];

function App() {
  const [rooms] = useState(initialRooms);
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('bookings');
    return saved ? JSON.parse(saved) : initialBookings;
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [newBooking, setNewBooking] = useState({ date: '', timeSlot: TIME_SLOTS[0], bookedBy: '' });
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [confirmingId, setConfirmingId] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    const onKey = e => {
      if (e.key !== 'Escape') return;
      if (showResetConfirm) setShowResetConfirm(false);
      else if (showModal) resetModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showModal, showResetConfirm]);

  // ---- #4: bookings sorted by date, then time slot ----
  const sortedBookings = [...bookings].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.timeSlot.localeCompare(b.timeSlot);
  });

  // ---- DERIVED: free slots for this room + date ----
  const availableSlots = TIME_SLOTS.filter(
    slot =>
      !bookings.some(
        b => b.roomId === selectedRoom?.id && b.date === newBooking.date && b.timeSlot === slot
      )
  );

  const errors = (() => {
    const errs = {};
    const { date, timeSlot, bookedBy } = newBooking;
    if (!date) errs.date = 'Please select a date.';
    else if (date < todayStr()) errs.date = 'You cannot book a room in the past.';
    if (!timeSlot) errs.timeSlot = 'Please choose a time slot.';
    if (!bookedBy.trim()) errs.bookedBy = 'Please enter your name.';
    return errs;
  })();

  const isValid = Object.keys(errors).length === 0;
  const showError = field => (touched[field] || submitAttempted) && errors[field];

  const handleDateChange = date => {
    const taken = bookings
      .filter(b => b.roomId === selectedRoom?.id && b.date === date)
      .map(b => b.timeSlot);
    const avail = TIME_SLOTS.filter(s => !taken.includes(s));
    setNewBooking(prev => ({
      ...prev,
      date,
      timeSlot: avail.includes(prev.timeSlot) ? prev.timeSlot : (avail[0] || ''),
    }));
    setTouched(t => ({ ...t, date: true }));
  };

  // ---- #3: pre-fill the user's name from last time ----
  const openModal = room => {
    setSelectedRoom(room);
    setShowModal(true);
    setNewBooking({
      date: '',
      timeSlot: TIME_SLOTS[0],
      bookedBy: localStorage.getItem('bookedBy') || '',
    });
    setTouched({});
    setSubmitAttempted(false);
  };

  const resetModal = () => {
    setShowModal(false);
    setSelectedRoom(null);
    setNewBooking({ date: '', timeSlot: TIME_SLOTS[0], bookedBy: '' });
    setTouched({});
    setSubmitAttempted(false);
  };

  const handleAddBooking = e => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!isValid) return;
    const newId = bookings.length ? Math.max(...bookings.map(b => b.id)) + 1 : 1;
    const booking = {
      id: newId,
      roomId: selectedRoom.id,
      date: newBooking.date,
      timeSlot: newBooking.timeSlot,
      bookedBy: newBooking.bookedBy.trim(),
    };
    setBookings([...bookings, booking]);
    localStorage.setItem('bookedBy', booking.bookedBy); // remember for next time
    resetModal();
  };

  const requestCancel = id => setConfirmingId(id);
  const abortCancel = () => setConfirmingId(null);
  const confirmCancel = id => {
    setBookings(bookings.filter(b => b.id !== id));
    setConfirmingId(null);
  };

  const confirmReset = () => {
    localStorage.removeItem('bookings');
    setBookings(initialBookings);
    setShowResetConfirm(false);
  };

  const getRoomName = roomId => {
    const room = rooms.find(r => r.id === roomId);
    return room ? room.name : 'Unknown';
  };

  return (
    <div className="app">
      <header>
        <h1>📅 Room Booking</h1>
      </header>

      <main>
        <section className="rooms-section">
          <h2>Available Rooms</h2>
          <div className="rooms-grid">
            {rooms.map(room => (
              <div key={room.id} className="room-card">
                <img src={room.image} alt={room.name} className="room-image" />
                <h3>{room.name}</h3>
                <p>Capacity: {room.capacity} people</p>
                <button onClick={() => openModal(room)}>Book this room</button>
              </div>
            ))}
          </div>
        </section>

        <section className="bookings-section">
          <div className="section-header">
            <h2>Current Bookings</h2>
            <button className="reset-btn" onClick={() => setShowResetConfirm(true)}>
              ↺ Reset Demo Data
            </button>
          </div>

          {/* ---- #5: nicer empty state ---- */}
          {sortedBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon" aria-hidden="true">📭</div>
              <p className="empty-state-title">No bookings yet</p>
              <p className="empty-state-text">
                Pick a room above and click <strong>Book this room</strong> to reserve it.
              </p>
            </div>
          ) : (
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Booked By</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedBookings.map(booking => (
                  <tr key={booking.id}>
                    <td>{getRoomName(booking.roomId)}</td>
                    <td>{booking.date}</td>
                    <td>{booking.timeSlot}</td>
                    <td>{booking.bookedBy}</td>
                    <td>
                      {confirmingId === booking.id ? (
                        <div className="confirm-inline">
                          <button
                            className="cancel-btn confirm-yes"
                            onClick={() => confirmCancel(booking.id)}
                          >
                            Confirm
                          </button>
                          <button
                            className="cancel-btn confirm-no"
                            onClick={abortCancel}
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          className="cancel-btn"
                          onClick={() => requestCancel(booking.id)}
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>

      {/* ---- Booking Modal ---- */}
      {showModal && selectedRoom && (
        <div className="modal-overlay" onClick={resetModal}>
          <div
            className="modal"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <h2 id="modal-title">Book {selectedRoom.name}</h2>
            <p>Capacity: {selectedRoom.capacity}</p>

            <form onSubmit={handleAddBooking} noValidate>
              <div className="form-group">
                <label htmlFor="booking-date">Date:</label>
                <input
                  id="booking-date"
                  type="date"
                  value={newBooking.date}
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
                    value={newBooking.timeSlot}
                    onChange={e => {
                      setNewBooking({ ...newBooking, timeSlot: e.target.value });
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
                  value={newBooking.bookedBy}
                  placeholder="Enter your name"
                  onChange={e => setNewBooking({ ...newBooking, bookedBy: e.target.value })}
                  onBlur={() => setTouched(t => ({ ...t, bookedBy: true }))}
                  aria-invalid={!!showError('bookedBy')}
                />
                {showError('bookedBy') && <p className="field-error">{errors.bookedBy}</p>}
              </div>

              <div className="modal-actions">
                <button type="button" onClick={resetModal}>Cancel</button>
                <button type="submit" disabled={!isValid}>Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---- Reset Confirm Modal ---- */}
      {showResetConfirm && (
        <div className="modal-overlay" onClick={() => setShowResetConfirm(false)}>
          <div
            className="modal confirm-modal"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
          >
            <h3 id="reset-title">Reset demo data?</h3>
            <p>
              This will remove all bookings and restore the original example data.
              This action can’t be undone.
            </p>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowResetConfirm(false)}>
                Cancel
              </button>
              <button type="button" className="danger-btn" onClick={confirmReset}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;