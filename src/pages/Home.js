import { Link } from 'react-router-dom';

export default function Home({ rooms, onBook }) {
  return (
    <section className="rooms-section">
      <h2>Available Rooms</h2>
      <div className="rooms-grid">
        {rooms.map(room => (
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
    </section>
  );
}