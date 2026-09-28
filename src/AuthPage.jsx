import together from './assets/together.svg';
import GbvBanner from './GbvBanner';
import AboutSection from './AboutSection';

// Everything the Login and Register pages share:
// title + caption + picture, then the form (children), then the banner and About section.
function AuthPage({ title, children }) {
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

      <GbvBanner />
      <AboutSection />
    </div>
  );
}

export default AuthPage;
