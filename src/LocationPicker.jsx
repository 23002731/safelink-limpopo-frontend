import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Rectangle, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './leafletIcons';
import { LIMPOPO_BOUNDS, LIMPOPO_GREEN, isInLimpopo, askForLocation, findPlace } from './geo';

// Tapping the map drops the pin there
function ClickToPlace({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

// Moves the map to the pin when it is set by a button or the search
function MoveTo({ value }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView([value.latitude, value.longitude], Math.max(map.getZoom(), 13));
  }, [value, map]);
  return null;
}

// Lets the user choose the map position of a report. Three ways, all optional:
//   (a) tap the small map to drop a pin (the pin can be dragged),
//   (b) "Use my current location" (the browser asks permission first),
//   (c) "Find this place" (searches the words typed in the "Village, area or landmark" box).
// The pin can only be inside Limpopo. A report can also be sent with no pin at all.
//   value    = {latitude, longitude} or null      onChange = called with a new value, or null
//   placeText = the text that "Find this place" searches for
function LocationPicker({ value, onChange, placeText }) {
  const [busy, setBusy] = useState('');      // '' | 'locating' | 'searching'
  const [problem, setProblem] = useState('');

  // Every way of choosing a spot ends here, so the Limpopo check happens in ONE place
  const pick = (latitude, longitude, outsideMessage) => {
    if (!isInLimpopo(latitude, longitude)) {
      setProblem(outsideMessage || 'That spot is outside Limpopo. Please choose a place inside the green outline.');
      return false;
    }
    setProblem('');
    onChange({ latitude, longitude });
    return true;
  };

  const useMyLocation = async () => {
    setProblem('');
    setBusy('locating');
    try {
      const here = await askForLocation();
      pick(here.latitude, here.longitude,
        'Your current location is outside Limpopo, so we did not use it. Tap the map to choose a place in Limpopo.');
    } catch {
      setProblem('We could not get your location. You can allow it in your browser settings, or tap the map instead.');
    } finally {
      setBusy('');
    }
  };

  const findThisPlace = async () => {
    const text = (placeText || '').trim();
    if (!text) {
      setProblem('First type the village, area or landmark in the box above, then press "Find this place".');
      return;
    }
    setProblem('');
    setBusy('searching');
    try {
      const found = await findPlace(text);
      if (found) pick(found.latitude, found.longitude);
      else setProblem(`We could not find "${text}" in Limpopo. Try a nearby town, or tap the map.`);
    } catch {
      setProblem('The place search is not working right now. Please tap the map instead.');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="field picker">
      <span className="label" id="picker-label">Map position (optional)</span>
      <span className="hint">
        Tap the map to drop a pin. You can drag the pin to move it. A pin helps people find the place,
        but you can send your report without one.
      </span>

      <div className="picker-buttons">
        <button type="button" className="btn-light" onClick={useMyLocation} disabled={busy !== ''}>
          {busy === 'locating' ? 'Finding you...' : 'Use my current location'}
        </button>
        <button type="button" className="btn-light" onClick={findThisPlace} disabled={busy !== ''}>
          {busy === 'searching' ? 'Searching...' : 'Find this place'}
        </button>
      </div>
      <p className="hint">
        "Use my current location" asks your browser for permission. We use your position once, only to
        place the pin on this report.
      </p>

      {problem && <p className="error" role="alert">{problem}</p>}

      <div className="picker-map" role="group" aria-labelledby="picker-label">
        <MapContainer bounds={LIMPOPO_BOUNDS} minZoom={6} maxBounds={LIMPOPO_BOUNDS} maxBoundsViscosity={1.0}
          scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
          <Rectangle bounds={LIMPOPO_BOUNDS} pathOptions={{ color: LIMPOPO_GREEN, weight: 2, fill: false }} />
          <ClickToPlace onPick={(lat, lng) => pick(lat, lng)} />
          <MoveTo value={value} />
          {value && (
            <Marker
              position={[value.latitude, value.longitude]}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const spot = e.target.getLatLng();
                  // Dropped outside Limpopo: say so and put the pin back
                  if (!pick(spot.lat, spot.lng)) e.target.setLatLng([value.latitude, value.longitude]);
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      {value && (
        <p className="coords">
          Pin: {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)}{' '}
          <button type="button" className="link-button" onClick={() => onChange(null)}>Remove pin</button>
        </p>
      )}

      <p className="hint">
        Place search by <a href="https://nominatim.org" target="_blank" rel="noopener noreferrer">OpenStreetMap Nominatim</a>.
        Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>.
      </p>
    </div>
  );
}

export default LocationPicker;
