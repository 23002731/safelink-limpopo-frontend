import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';
import VerifyEmail from './VerifyEmail';
import RemoveContact from './RemoveContact';
import Home from './Home';
import ReportIncident from './ReportIncident';
import MissingPersons from './MissingPersons';
import ReportMissingPerson from './ReportMissingPerson';
import TrustedContacts from './TrustedContacts';
import SafetyHub from './SafetyHub';
import Statistics from './Statistics';
import MyReports from './MyReports';
import CasePage from './CasePage';
import ModeratorDashboard from './ModeratorDashboard';
import AdminUsers from './AdminUsers';
import AuditLog from './AuditLog';
import { canModerate, isAdmin } from './statusText';
import Shell from './Shell';
import './App.css';

// Login and Register are older components that ask for "switch" functions.
// These small wrappers connect them to the router (navigate = go to another page).
function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  return (
    <Login
      onLogin={onLogin}
      switchToRegister={() => navigate('/register')}
      switchToForgot={() => navigate('/forgot-password')}
    />
  );
}

function RegisterPage() {
  const navigate = useNavigate();
  return <Register switchToLogin={() => navigate('/')} />;
}

function ForgotPasswordPage() {
  const navigate = useNavigate();
  return <ForgotPassword switchToLogin={() => navigate('/')} />;
}

function App() {
  // Who is logged in? (login stores these in localStorage, see Login.jsx)
  const [user, setUser] = useState(() => {
    const username = localStorage.getItem('username');
    return username ? { username, role: localStorage.getItem('role') } : null;
  });

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);   // the pages below change to the logged-out set, and any other address goes to "/"
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Shell = navigation bar + footer + Emergency Help button around every page */}
        <Route element={<Shell user={user} onLogout={handleLogout} />}>

          {/* Pages that work whether or not you are logged in.
              (The links in our emails open the first three - see EmailService in the backend.) */}
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/remove-contact" element={<RemoveContact />} />
          <Route path="/safety-hub" element={<SafetyHub />} />
          {/* The statistics are public: numbers only */}
          <Route path="/statistics" element={<Statistics />} />

          {user ? (
            <>
              <Route path="/" element={<Home user={user} />} />
              <Route path="/report" element={<ReportIncident />} />
              <Route path="/missing-persons" element={<MissingPersons />} />
              <Route path="/missing-persons/report" element={<ReportMissingPerson />} />
              <Route path="/missing-persons/:id" element={<CasePage kind="missing" user={user} />} />
              <Route path="/incidents/:id" element={<CasePage kind="incident" user={user} />} />
              <Route path="/my-reports" element={<MyReports />} />
              <Route path="/contacts" element={<TrustedContacts />} />

              {/* Only for moderators / administrators. Everybody else is sent Home by the "*" route below.
                  (This only hides the pages: the server refuses the requests of anyone else as well.) */}
              {canModerate(user) && <Route path="/moderator" element={<ModeratorDashboard />} />}
              {isAdmin(user) && <Route path="/admin/users" element={<AdminUsers />} />}
              {isAdmin(user) && <Route path="/admin/audit" element={<AuditLog />} />}
            </>
          ) : (
            <>
              <Route path="/" element={<LoginPage onLogin={setUser} />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </>
          )}

          {/* Any other address: go to the home / login page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
