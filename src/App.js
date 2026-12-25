import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Nav from './components/Nav';
import BookingModal from './components/BookingModal';
import Home from './pages/Home';
import Bookings from './pages/Bookings';
import RoomDetail from './pages/RoomDetail';
import Calendar from './pages/Calendar';
import NotFound from './pages/NotFound';
import { initialRooms, initialBookings } from './data';

export default function App() {
  const [rooms] = useState(initialRooms);
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('bookings');
    return saved ? JSON.parse(saved) : initialBookings;
  });
  const [modalState, setModalState] = useState(null); // { room, booking? }
  const [notification, setNotification] = useState(null);

  // Dark mode state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [notification]);

  const openBook = room => setModalState({ room, booking: null });
  const openEdit = booking => {
    const room = rooms.find(r => r.id === booking.roomId);
    if (room) setModalState({ room, booking });
  };
  const closeModal = () => setModalState(null);

  const addBookings = payload => {
    const { roomId, dates, timeSlot, bookedBy } = payload;

    setBookings(prev => {
      let nextId = prev.length ? Math.max(...prev.map(b => b.id)) + 1 : 1;
      const newItems = dates.map(date => ({
        id: nextId++,
        roomId,
        date,
        timeSlot,
        bookedBy,
      }));
      return [...prev, ...newItems];
    });

    localStorage.setItem('bookedBy', bookedBy);

    const room = rooms.find(r => r.id === roomId);
    setNotification({
      title: dates.length > 1 ? `${dates.length} recurring bookings confirmed!` : 'Booking successful!',
      message: `${room?.name || 'Room'} on ${dates.length > 1 ? `${dates.length} dates` : dates[0]} at ${timeSlot}`,
    });

    closeModal();
  };

  const updateBooking = updated => {
    setBookings(prev => prev.map(b => (b.id === updated.id ? updated : b)));
    localStorage.setItem('bookedBy', updated.bookedBy);

    const room = rooms.find(r => r.id === updated.roomId);
    setNotification({
      title: 'Booking updated!',
      message: `${room?.name || 'Room'} on ${updated.date} at ${updated.timeSlot}`,
    });

    closeModal();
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
          <Nav theme={theme} onToggleTheme={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))} />
        </header>

        <main>
          <Routes>
            <Route path="/" element={<Home rooms={rooms} bookings={bookings} onBook={openBook} />} />
            <Route
              path="/calendar"
              element={<Calendar rooms={rooms} bookings={bookings} onEdit={openEdit} />}
            />
            <Route
              path="/bookings"
              element={
                <Bookings
                  bookings={bookings}
                  rooms={rooms}
                  onCancel={cancelBooking}
                  onEdit={openEdit}
                  onReset={resetData}
                />
              }
            />
            <Route
              path="/rooms/:roomId"
              element={<RoomDetail rooms={rooms} bookings={bookings} onBook={openBook} />}
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {modalState && (
          <BookingModal
            room={modalState.room}
            booking={modalState.booking}
            bookings={bookings}
            onSubmit={modalState.booking ? updateBooking : addBookings}
            onClose={closeModal}
          />
        )}

        {notification && (
          <div className="toast-success" role="status" aria-live="polite">
            <div className="toast-icon" aria-hidden="true">✓</div>
            <div className="toast-content">
              <strong>{notification.title}</strong>
              <p>{notification.message}</p>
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