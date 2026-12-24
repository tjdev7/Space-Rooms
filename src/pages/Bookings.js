import { useState } from 'react';

export default function Bookings({ bookings, rooms, onCancel, onReset }) {
  const [confirmingId, setConfirmingId] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const getRoomName = roomId => {
    const room = rooms.find(r => r.id === roomId);
    return room ? room.name : 'Unknown';
  };

  const sorted = [...bookings].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.timeSlot.localeCompare(b.timeSlot);
  });

  const confirmCancel = id => {
    onCancel(id);
    setConfirmingId(null);
  };

  const confirmReset = () => {
    onReset();
    setShowResetConfirm(false);
  };

  return (
    <section className="bookings-section">
      <div className="section-header">
        <h2>Current Bookings</h2>
        <button className="reset-btn" onClick={() => setShowResetConfirm(true)}>
          ↺ Reset Demo Data
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon" aria-hidden="true">📭</div>
          <p className="empty-state-title">No bookings yet</p>
          <p className="empty-state-text">
            Pick a room on the <strong>Rooms</strong> tab and reserve a time slot.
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
            {sorted.map(booking => (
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
                        onClick={() => setConfirmingId(null)}
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      className="cancel-btn"
                      onClick={() => setConfirmingId(booking.id)}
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
              This action cannot be undone.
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
    </section>
  );
}