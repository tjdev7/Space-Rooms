import { useState } from 'react';
import { Link } from 'react-router-dom';
import { todayStr } from '../data';

export default function Home({ rooms, bookings, onBook }) {
  const [query, setQuery] = useState('');
  const [minCapacity, setMinCapacity] = useState(0);
  const [availableToday, setAvailableToday] = useState(false);

  const today = todayStr();

  const filteredRooms = rooms.filter(room => {
    if (room.name.toLowerCase().includes(query.toLowerCase()) === false) return false;
    if (room.capacity < minCapacity) return false;
    if (availableToday) {
      // Must have at least one free slot today
      const takenToday = bookings
        .filter(b => b.roomId === room.id && b.date === today)
        .map(b => b.timeSlot);
      if (takenToday.length >= 8) return false;
    }
    return true;
  });

  return (
    <section className="rooms-section">
      <div className="section-header">
        <h2>Available Rooms</h2>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          placeholder="Search rooms by name..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="filter-input"
          aria-label="Search rooms"
        />

        <select
          value={minCapacity}
          onChange={e => setMinCapacity(Number(e.target.value))}
          className="filter-input"
          aria-label="Minimum capacity"
        >
          <option value={0}>Any capacity</option>
          <option value={6}>6+ people</option>
          <option value={10}>10+ people</option>
          <option value={15}>15+ people</option>
          <option value={20}>20+ people</option>
        </select>

        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={availableToday}
            onChange={e => setAvailableToday(e.target.checked)}
          />
          Available today
        </label>
      </div>

      {filteredRooms.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon" aria-hidden="true">🔍</div>
          <p className="empty-state-title">No rooms match your filters</p>
          <p className="empty-state-text">Try adjusting your search or capacity filter.</p>
        </div>
      ) : (
        <div className="rooms-grid">
          {filteredRooms.map(room => (
            <div key={room.id} className="room-card">
              <Link to={`/rooms/${room.id}`} className="room-image-link">
                <img src={room.image} alt={room.name} className="room-image" />
              </Link>
              <h3>{room.name}</h3>
              <p>Capacity: {room.capacity} people</p>
              <div className="room-card-actions">
                <button onClick={() => onBook(room)}>Book this room</button>
                <Link to={`/rooms/${room.id}`} className="link-btn">Details</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}