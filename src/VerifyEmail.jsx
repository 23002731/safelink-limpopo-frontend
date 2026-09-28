import { useEffect, useRef, useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';
import ResendVerification from './ResendVerification';
import { readApiError } from './apiErrors';

// The link in the verification email looks like
//   http://localhost:5173/verify-email?token=...
// This page reads the token, asks the backend to verify it, and shows the result.
function VerifyEmail() {
  const token = new URLSearchParams(window.location.search).get('token');

  // No token in the address = nothing to check, so we start on the error screen
  const [state, setState] = useState(token ? 'loading' : 'error');   // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState(
    token ? '' : 'This page needs the link from your email. Please open the link again.'
  );

  // A token works only once. In development React runs effects twice, so this
  // "already called" flag makes sure we only send the token one time.
  const alreadyCalled = useRef(false);

  useEffect(() => {
    if (!token || alreadyCalled.current) return;
    alreadyCalled.current = true;

    api.get('/auth/verify-email', { params: { token } })
      .then((res) => { setState('success'); setMessage(res.data.message); })
      .catch((err) => { setState('error'); setMessage(readApiError(err).message); });
  }, [token]);

  return (
    <AuthPage title="Verify your email" compact>
      {state === 'loading' && <p role="status">Checking your link...</p>}

      {state === 'success' && (
        <>
          <p className="success" role="status">{message}</p>
          <a className="btn btn-block" href="/">Go to log in</a>
        </>
      )}

      {state === 'error' && (
        <>
          <p className="error" role="alert">{message}</p>
          <ResendVerification />
          <p style={{ marginTop: 12, marginBottom: 0 }}><a href="/">Back to log in</a></p>
        </>
      )}
    </AuthPage>
  );
}

export default VerifyEmail;
