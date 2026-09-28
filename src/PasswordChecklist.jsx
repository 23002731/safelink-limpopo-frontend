import { PASSWORD_RULES } from './passwordRules';

// Live checklist: a tick appears next to each rule as soon as the password meets it.
function PasswordChecklist({ password }) {
  return (
    <ul className="checklist" aria-label="Password rules">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li key={rule.label} className={met ? 'met' : ''}>
            <span aria-hidden="true" className="tick">{met ? '✔' : '○'}</span>
            {rule.label}
            {/* Screen readers cannot see the tick, so say it in words */}
            <span className="sr-only">{met ? ' - done' : ' - not done yet'}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default PasswordChecklist;
