import { useState } from 'react';
import api from './api';
import AuthPage from './AuthPage';
import { readApiError } from './apiErrors';

// The link in the "X added you as a trusted contact" email looks like
//   http://localhost:5173/remove-contact?token=...
// The person does NOT need an account. We ask them to confirm first (so that an email
// scanner that merely opens the link cannot remove them), then call the backend.
function RemoveContact() {
  const token = new URLSearchParams(window.location.search).get('token');

  const [state, setState] = useState(token ? 'ask' : 'error');   // 'ask' | 'success' | 'error'
  const [message, setMessage] = useState(
    token ? '' : 'This page needs the link from your email. Please open the link again.'
  );

  const remove = () => {
    api.post('/contacts/remove-me', null, { params: { token } })
      .then((res) => { setState('success'); setMessage(res.data.message); })
      .catch((err) => { setState('error'); setMessage(readApiError(err).message); });
  };

  return (
    <AuthPage title="Trusted contact" compact>
      {state === 'ask' && (
        <>
          <p>
            Someone added you as a trusted contact on SafeLink Limpopo. If they press SOS, you get an email
            so you can check on them.
          </p>
          <p>Do you want to be removed?</p>
          <button className="btn-block" onClick={remove}>Yes, remove me</button>
          <p style={{ marginTop: 12, marginBottom: 0 }}>Or just close this page to stay a trusted contact.</p>
        </>
      )}
      {state === 'success' && <p className="success" role="status">{message}</p>}
      {state === 'error' && <p className="error" role="alert">{message}</p>}
    </AuthPage>
  );
}

export default RemoveContact;
