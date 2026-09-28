import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from './api';
import Page from './Page';
import Icon from './Icon';
import SosButton from './SosButton';
import IncidentMap from './IncidentMap';
import { telLink } from './emergencyNumbers';

// One big card that links to a page.
function ActionCard({ to, icon, title, hint }) {
  return (
    <Link className="action-card" to={to}>
      <Icon name={icon} />
      <span className="action-title">{title}</span>
      <span className="action-hint">{hint}</span>
    </Link>
  );
}

// The home page (logged in): action cards on top, the Limpopo map at the bottom.
// Every card leads to something that exists in the app.
function Home({ user }) {
  const [incidents, setIncidents] = useState([]);
  // A page can hand us a short message when it sends the user back here (for example "Your report was sent")
  const flash = useLocation().state?.flash;

  const fetchIncidents = () => {
    api.get('/incidents')
      .then(response => setIncidents(response.data))
      .catch(error => console.error('Error fetching incidents:', error));
  };

  useEffect(() => { fetchIncidents(); }, []);

  const isModerator = user.role === 'MODERATOR' || user.role === 'ADMIN';

  return (
    <Page wide title={`Hello, ${user.username}`} lead="What do you need today?">
      {flash && <p className="success" role="status">{flash}</p>}

      <ul className="cards-grid">
        <li className="action-wide"><SosButton variant="card" /></li>
        <li><ActionCard to="/safety-hub" icon="phone" title="Emergency help" hint="Call buttons and helplines" /></li>
        <li><ActionCard to="/report" icon="report" title="Report an incident" hint="Tell the community what happened" /></li>
        <li><ActionCard to="/missing-persons" icon="search" title="Missing persons" hint="Search or report a case" /></li>
        <li><ActionCard to="/contacts" icon="users" title="Trusted contacts" hint="Who we tell when you press SOS" /></li>
      </ul>

      <p className="danger-line">
        In danger now? Call <a href={telLink('10111')}>10111</a> or <a href={telLink('112')}>112</a>
      </p>

      <section className="map-card" aria-labelledby="map-title">
        <h2 id="map-title">Incidents near you</h2>
        <div className="map-box">
          <IncidentMap incidents={incidents} isModerator={isModerator} onChanged={fetchIncidents} />
        </div>
      </section>
    </Page>
  );
}

export default Home;
