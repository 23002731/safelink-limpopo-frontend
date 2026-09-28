import { useState } from 'react';
import Footer from './Footer';
import SafetyHub from './SafetyHub';

// The frame around every page (login, register and the map):
//   [ main area + Emergency Help button ]
//   [ footer with emergency numbers     ]
// `scroll` = true for normal pages that may be taller than the screen (login/register).
// `scroll` = false for the map, which must fill the space exactly.
function Shell({ scroll, children }) {
  const [showHub, setShowHub] = useState(false);

  return (
    <div className="shell">
      <div className="shell-main">
        <div className={scroll ? 'shell-scroll' : 'shell-fill'}>{children}</div>
        <button className="btn-red emergency-btn" onClick={() => setShowHub(true)}>
          Emergency Help
        </button>
      </div>
      <Footer />
      {showHub && <SafetyHub onClose={() => setShowHub(false)} />}
    </div>
  );
}

export default Shell;
