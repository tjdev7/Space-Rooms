import { useState } from 'react';
import {
  getStartOfWeek,
  toDateStr,
} from '../data';

export default function Calendar({ rooms, bookings, onEdit }) {
  const [weekStart, setWeekStart] = useState(() => getStartOfWeek(new Date()));
  const [roomFilter, setRoomFilter] = useState('all');

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const weekLabel = `${days[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  const today = toDateStr(new Date());

  const getRoomName = id => rooms.find(r => r.id === id)?.name || 'Unknown';

  const bookingsForDay = dayStr =>
    bookings
      .filter(b => b.date === dayStr && (roomFilter === 'all' || b.roomId === Number(roomFilter)))
      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));

  const shiftWeek = delta => {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + delta * 7);
    setWeekStart(next);
  };

  return (
    <section className="calendar-section">
      <div className="calendar-header">
        <div className="calendar-nav">
          <button className="link-btn" onClick={() => shiftWeek(-1)}>← Prev</button>
          <button className="link-btn" onClick={() => setWeekStart(getStartOfWeek(new Date()))}>
            Today
          </button>
          <button className="link-btn" onClick={() => shiftWeek(1)}>Next →</button>
        </div>
        <h2 className="calendar-title">{weekLabel}</h2>
        <select
          className="filter-input"
          value={roomFilter}
          onChange={e => setRoomFilter(e.target.value)}
          aria-label="Filter calendar by room"
        >
          <option value="all">All rooms</option>
          {rooms.map(r => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      <div className="calendar-grid">
        {days.map(day => {
          const dayStr = toDateStr(day);
          const dayBookings = bookingsForDay(dayStr);
          const isToday = dayStr === today;

          return (
            <div key={dayStr} className={`calendar-day${isToday ? ' today' : ''}`}>
              <div className="calendar-day-header">
                <span className="day-name">
                  {day.toLocaleDateString(undefined, { weekday: 'short' })}
                </span>
                <span className="day-number">{day.getDate()}</span>
              </div>

              <div className="calendar-day-body">
                {dayBookings.length === 0 ? (
                  <p className="calendar-empty">No bookings</p>
                ) : (
                  dayBookings.map(b => (
                    <div key={b.id} className="calendar-booking">
                      <div className="calendar-booking-time">{b.timeSlot}</div>
                      <div className="calendar-booking-room">{getRoomName(b.roomId)}</div>
                      <div className="calendar-booking-user">{b.bookedBy}</div>
                      <button
                        className="calendar-edit-btn"
                        onClick={() => onEdit(b)}
                      >
                        Edit
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}