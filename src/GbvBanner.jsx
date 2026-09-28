import ribbon from './assets/ribbon.svg';

// Purple awareness banner shown on the login and register pages.
function GbvBanner() {
  return (
    <section className="gbv-banner" aria-label="Stop gender-based violence">
      <img src={ribbon} alt="" />
      <div>
        <h2>Stop gender-based violence</h2>
        <p>Everyone has the right to feel safe. If someone is hurting you, or someone you know, help is available.</p>
      </div>
    </section>
  );
}

export default GbvBanner;
