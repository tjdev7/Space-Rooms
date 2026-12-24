// src/App.js
import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Nav from './components/Nav';
import BookingModal from './components/BookingModal';
import Home from './pages/Home';
import Bookings from './pages/Bookings';
import RoomDetail from './pages/RoomDetail';
import NotFound from './pages/NotFound';
import { initialRooms, initialBookings } from './data';

export default function App() {
  const [rooms] = useState(initialRooms);
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('bookings');
    return saved ? JSON.parse(saved) : initialBookings;
  });
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Auto-dismiss success notification after 5 seconds
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [notification]);

  const addBooking = data => {
    setBookings(prev => {
      const newId = prev.length ? Math.max(...prev.map(b => b.id)) + 1 : 1;
      return [...prev, { id: newId, ...data }];
    });

    localStorage.setItem('bookedBy', data.bookedBy);

    const room = rooms.find(r => r.id === data.roomId);
    setNotification({
      roomName: room ? room.name : 'Room',
      date: data.date,
      timeSlot: data.timeSlot,
      bookedBy: data.bookedBy,
    });

    setSelectedRoom(null);
  };

  const cancelBooking = id =>
    setBookings(prev => prev.filter(b => b.id !== id));

  const resetData = () => {
    localStorage.removeItem('bookings');
    setBookings(initialBookings);
  };

  return (
    <HashRouter>
      <div className="app">
        <header>
          <h1>📅 Space Rooms</h1>
          <Nav />
        </header>

        <main>
          <Routes>
            <Route path="/" element={<Home rooms={rooms} onBook={setSelectedRoom} />} />
            <Route
              path="/bookings"
              element={
                <Bookings
                  bookings={bookings}
                  rooms={rooms}
                  onCancel={cancelBooking}
                  onReset={resetData}
                />
              }
            />
            <Route
              path="/rooms/:roomId"
              element={<RoomDetail rooms={rooms} bookings={bookings} onBook={setSelectedRoom} />}
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {selectedRoom && (
          <BookingModal
            room={selectedRoom}
            bookings={bookings}
            onSubmit={addBooking}
            onClose={() => setSelectedRoom(null)}
          />
        )}

        {/* Success toast */}
        {notification && (
          <div className="toast-success" role="status" aria-live="polite">
            <div className="toast-icon" aria-hidden="true">✓</div>
            <div className="toast-content">
              <strong>Booking successful!</strong>
              <p>
                {notification.roomName} on {notification.date} at {notification.timeSlot}
              </p>
            </div>
            <button
              type="button"
              className="toast-close"
              onClick={() => setNotification(null)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}
      </div>
    </HashRouter>
  );
}