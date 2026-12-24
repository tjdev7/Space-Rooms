import { Link, useParams } from 'react-router-dom';

export default function RoomDetail({ rooms, bookings, onBook }) {
    const { roomId } = useParams();
    const room = rooms.find(r => r.id === Number(roomId));

    if (!room) {
        return (
            <section className="room-detail">
                <h2>Room not found</h2>
                <p>That room doesn’t exist.</p>
                <Link to="/" className="link-btn">← Back to rooms</Link>
            </section>
        );
    }

    const roomBookings = [...bookings]
        .filter(b => b.roomId === room.id)
        .sort((a, b) => a.date.localeCompare(b.date) || a.timeSlot.localeCompare(b.timeSlot));

    return (
        <section className="room-detail">
            <Link to="/" className="back-link">← Back to rooms</Link>
            <img src={room.image} alt={room.name} className="room-detail-image" />
            <h2>{room.name}</h2>
            <p className="room-detail-capacity">Capacity: {room.capacity} people</p>
            <button className="primary-btn" onClick={() => onBook(room)}>
                Book this room
            </button>

            <h3 className="room-detail-subhead">Upcoming bookings</h3>
            {roomBookings.length === 0 ? (
                <p>No bookings for this room yet.</p>
            ) : (
                <ul className="room-bookings-list">
                    {roomBookings.map(b => (
                        <li key={b.id}>
                            <strong>{b.date}</strong> · {b.timeSlot} · {b.bookedBy}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}