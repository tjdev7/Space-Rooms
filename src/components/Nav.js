import { NavLink } from 'react-router-dom';

export default function Nav({ theme, onToggleTheme }) {
  const cls = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <nav className="nav">
      <div className="nav-links">
        <NavLink to="/" end className={cls}>Rooms</NavLink>
        <NavLink to="/calendar" className={cls}>Calendar</NavLink>
        <NavLink to="/bookings" className={cls}>My Bookings</NavLink>
      </div>
      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
      </button>
    </nav>
  );
}