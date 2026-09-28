import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import NavBar from './NavBar';
import Footer from './Footer';
import DemoBanner from './DemoBanner';

// The frame around EVERY page:
//   [ demo banner (always visible)          ]
//   [ navigation bar, with Quick exit       ]
//   [ the page (scrolls) + Emergency Help   ]
//   [ footer with emergency numbers         ]
// <Outlet /> is where react-router puts the page for the current address.
function Shell({ user, onLogout }) {
  const { pathname } = useLocation();
  const mainRef = useRef(null);

  // A new page starts at the top
  useEffect(() => { mainRef.current?.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="shell">
      <DemoBanner />
      <NavBar loggedIn={!!user} role={user?.role} onLogout={onLogout} />
      <div className="shell-main">
        <main className="shell-scroll" ref={mainRef}>
          <Outlet />
        </main>
        {/* On the Safety Hub itself the button would only point at the page you are on */}
        {pathname !== '/safety-hub' && (
          <Link className="btn btn-red emergency-btn" to="/safety-hub">Emergency Help</Link>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default Shell;
