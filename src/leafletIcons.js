// Makes the default Leaflet marker pictures work when the app is built with Vite.
// (Leaflet looks for its marker images by guessing a folder, which fails after bundling,
// so we import the pictures and tell Leaflet exactly where they are.)
// Import this file once in every file that draws a <Marker>.
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});
