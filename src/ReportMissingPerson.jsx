import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import Page from './Page';
import Field from './Field';
import LocationPicker from './LocationPicker';
import { readApiError } from './apiErrors';

// The "Report a missing person" page. The last seen place in words is required; the pin is optional.
function ReportMissingPerson() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', age: '', description: '', lastSeenPlace: '', lastSeenDateTime: '',
  });
  const [pin, setPin] = useState(null);
  const [problem, setProblem] = useState({ message: '', fields: {} });
  const errorBox = useRef(null);
  const [failures, setFailures] = useState(0);   // counts refused reports

  // When a report is refused, bring the message into view (the form is long, so it may be off screen).
  // This runs once per refused report, not while the person is typing the fixes.
  useEffect(() => {
    if (failures > 0) errorBox.current?.scrollIntoView({ block: 'center' });
  }, [failures]);

  const edit = (name, value) => {
    setForm({ ...form, [name]: value });
    setProblem({ ...problem, fields: { ...problem.fields, [name]: '' } });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProblem({ message: '', fields: {} });
    try {
      const res = await api.post('/missing-persons', {
        fullName: form.fullName,
        age: form.age ? parseInt(form.age, 10) : null,
        description: form.description,
        lastSeenPlace: form.lastSeenPlace,
        lastSeenDateTime: form.lastSeenDateTime,
        lastSeenLatitude: pin ? pin.latitude : null,
        lastSeenLongitude: pin ? pin.longitude : null,
      });
      // Go to the list and hand it the saved case: the list reloads, shows "Report saved" and puts this case first
      navigate('/missing-persons', { state: { newCase: res.data, at: Date.now() } });
    } catch (err) {
      setFailures(count => count + 1);
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        setProblem({ message: 'Your login has expired. Please log out and log in again.', fields: {} });
      } else {
        setProblem(readApiError(err));
      }
    }
  };

  const FIELD_LABELS = {
    fullName: 'Full name', age: 'Age', description: 'Description', lastSeenDateTime: 'Last seen (date and time)',
    lastSeenPlace: 'Village, area or landmark', lastSeenLatitude: 'Map pin', lastSeenLongitude: 'Map pin',
  };
  const fieldProblems = Object.entries(problem.fields).filter(([, text]) => text);

  const pinProblem = problem.fields.lastSeenLatitude || problem.fields.lastSeenLongitude;

  return (
    <Page title="Report a missing person" lead="Give as much detail as you can. It helps people recognise them.">
      <p className="hint-box">In immediate danger, or a child is missing? Call <a href="tel:10111">10111</a> or <a href="tel:112">112</a> first.</p>

      <form onSubmit={handleSubmit} noValidate>
        <Field id="mp-name" label="Full name" value={form.fullName} error={problem.fields.fullName}
          onChange={e => edit('fullName', e.target.value)} />
        <Field id="mp-age" label="Age" hint="If you know it" inputMode="numeric"
          value={form.age} error={problem.fields.age}
          onChange={e => edit('age', e.target.value)} />
        <Field id="mp-description" as="textarea" label="Description" hint="Clothing, height, anything that helps"
          value={form.description} error={problem.fields.description}
          onChange={e => edit('description', e.target.value)} />
        <Field id="mp-when" label="Last seen (date and time)" type="datetime-local"
          value={form.lastSeenDateTime} error={problem.fields.lastSeenDateTime}
          onChange={e => edit('lastSeenDateTime', e.target.value)} />
        <Field id="mp-place" label="Village, area or landmark" hint="Where were they last seen?" maxLength={200}
          value={form.lastSeenPlace} error={problem.fields.lastSeenPlace}
          onChange={e => edit('lastSeenPlace', e.target.value)} />

        <LocationPicker value={pin} onChange={setPin} placeText={form.lastSeenPlace} />
        {pinProblem && <p className="field-error" role="alert">{pinProblem}</p>}

        {/* The reason the report was NOT saved, right next to the button that was pressed */}
        {(problem.message || fieldProblems.length > 0) && (
          <div className="error" role="alert" ref={errorBox}>
            <p style={{ margin: 0 }}>{problem.message || 'The report was not saved. Please fix this:'}</p>
            <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
              {fieldProblems.map(([name, text]) => (
                <li key={name}><strong>{FIELD_LABELS[name] || name}:</strong> {text}</li>
              ))}
            </ul>
          </div>
        )}

        <button type="submit" className="btn-block" style={{ marginBottom: 10 }}>Send report</button>
        <button type="button" className="btn-light btn-block" onClick={() => navigate('/missing-persons')}>Cancel</button>
      </form>
    </Page>
  );
}

export default ReportMissingPerson;
