import { NavLink } from 'react-router-dom';

export default function Nav() {
  const cls = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  return (
    <nav className="nav">
      <NavLink to="/" end className={cls}>Rooms</NavLink>
      <NavLink to="/bookings" className={cls}>My Bookings</NavLink>
    </nav>
  );
}