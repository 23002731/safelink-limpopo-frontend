import { FOOTER_NUMBERS, telLink } from './emergencyNumbers';

// Slim purple footer shown on every page. Each number is a tap-to-call link.
function Footer() {
  return (
    <footer className="footer" aria-label="Emergency numbers">
      <ul>
        {FOOTER_NUMBERS.map(n => (
          <li key={n.number}>
            <a href={telLink(n.number)}>
              {n.name} <strong>{n.number}</strong>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}

export default Footer;
