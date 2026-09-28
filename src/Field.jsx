// One form field: a label, an optional hint, the input, and the field's OWN error message
// (the text the backend sent for this field). Extra content (like the password checklist)
// can be passed as children and appears under the input.
// as="textarea" makes a bigger text box instead of a one-line input.
function Field({ id, label, hint, error, children, as: Control = 'input', ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      <Control
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...inputProps}
      />
      {error && <p className="field-error" id={`${id}-error`} role="alert">{error}</p>}
      {children}
    </div>
  );
}

export default Field;
