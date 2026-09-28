// "About SafeLink Limpopo" - three short parts in plain language.
// Only describes things the app can really do.
function AboutSection() {
  return (
    <section className="about" aria-labelledby="about-title">
      <h2 id="about-title">About SafeLink Limpopo</h2>

      <h3>What it is</h3>
      <p>SafeLink Limpopo is a community safety platform for Limpopo. People share what is happening in their area, so everyone can stay safer.</p>

      <h3>What you can do</h3>
      <ul>
        <li>Report an incident, such as a crime or an accident.</li>
        <li>Report a missing person.</li>
        <li>See reported incidents on a map of Limpopo.</li>
        <li>Find emergency numbers and safety tips.</li>
      </ul>

      <h3>How to start in 3 steps</h3>
      <ol>
        <li>Register for a free account.</li>
        <li>Log in with your username and password.</li>
        <li>Report an incident, or look at the map.</li>
      </ol>

      <p className="warning">
        In immediate danger, call 10111 or 112 first. SafeLink does not replace emergency services.
      </p>
    </section>
  );
}

export default AboutSection;
