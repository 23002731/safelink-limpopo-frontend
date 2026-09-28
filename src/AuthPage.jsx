import together from './assets/together.svg';
import GbvBanner from './GbvBanner';
import AboutSection from './AboutSection';

// Everything the Login and Register pages share:
// title + caption + picture, then the form (children), then the banner and About section.
// compact = true leaves out the banner and About section (used for the short pages such as
// "forgot password" and "verify email").
function AuthPage({ title, compact, children }) {
  return (
    <div className="auth-page">
      <div className="auth-hero">
        <img src={together} alt="" />
        <div>
          <h1>SafeLink Limpopo</h1>
          <p className="caption">Your community. Your safety. Report it. Stop it.</p>
        </div>
      </div>

      <div className="auth-card">
        <h2>{title}</h2>
        {children}
      </div>

      {!compact && <GbvBanner />}
      {!compact && <AboutSection />}
    </div>
  );
}

export default AuthPage;
