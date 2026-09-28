import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

// Leaves the site at once. location.replace puts google.com in place of this page in the
// browser history, so the Back button does NOT bring the person back here.
// (Useful when someone needs to hide quickly what they were looking at.)
const quickExit = () => window.location.replace('https://www.google.com');

// The top bar on every page.
//   Logged in:  Home, Report, Missing persons, My reports, Trusted contacts, Statistics, Safety Hub, Logout
//   Moderators also get "Moderator"; administrators also get "Users" and "Audit log"
//   Logged out: only the Safety Hub and Statistics (both are public; the emergency numbers must work before login)
// On phones the links are hidden behind a "Menu" button. "Quick exit" is always visible.
function NavBar({ loggedIn, role, onLogout }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // NavLink adds the class "active" to the link of the page we are on
  const item = (to, text, end) => (
    <li><NavLink to={to} end={end} onClick={close}>{text}</NavLink></li>
  );

  return (
    <header className="topnav">
      <Link to="/" className="brand" onClick={close}>SafeLink Limpopo</Link>

      <nav id="main-nav" aria-label="Main" className={loggedIn ? (open ? 'open' : '') : 'simple'}>
        <ul>
          {loggedIn && item('/', 'Home', true)}
          {loggedIn && item('/report', 'Report')}
          {loggedIn && item('/missing-persons', 'Missing persons')}
          {loggedIn && item('/my-reports', 'My reports')}
          {loggedIn && item('/contacts', 'Trusted contacts')}
          {item('/statistics', 'Statistics')}
          {item('/safety-hub', 'Safety Hub')}
          {/* Moderators and administrators see the dashboard; only administrators see the last two */}
          {loggedIn && (role === 'MODERATOR' || role === 'ADMIN') && item('/moderator', 'Moderator')}
          {loggedIn && role === 'ADMIN' && item('/admin/users', 'Users')}
          {loggedIn && role === 'ADMIN' && item('/admin/audit', 'Audit log')}
          {loggedIn && (
            <li><button type="button" className="nav-logout btn-light" onClick={() => { close(); onLogout(); }}>Logout</button></li>
          )}
        </ul>
      </nav>

      <button type="button" className="btn-quit" onClick={quickExit}
        title="Leave this site now. The Back button will not return here.">
        Quick exit
      </button>

      {loggedIn && (
        <button type="button" className="btn-light menu-toggle" aria-expanded={open}
          aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close menu' : 'Menu'}
        </button>
      )}
    </header>
  );
}

export default NavBar;
