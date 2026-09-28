// A permanent banner at the top of EVERY page (it is placed in Shell.jsx).
// It has no close button on purpose: visitors must always see that this is a demo.
function DemoBanner() {
  return (
    <div className="demo-banner" role="note">
      Student project demo. Not an emergency service. Do not enter real personal details.
      In danger call 10111 or 112.
    </div>
  );
}

export default DemoBanner;
