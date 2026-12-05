// The city pages. They are listed alphabetically on the hub and in each page's footer.
// To add a city: read cities/RESEARCH.md, fill in a new file from the city's own website and
// municipal code, add it here, then run `node scripts/build-cities.mjs` and `node --test`.
import bellflower from './bellflower.mjs';
import carson from './carson.mjs';
import compton from './compton.mjs';
import downey from './downey.mjs';
import gardena from './gardena.mjs';
import huntingtonPark from './huntington-park.mjs';
import lakewood from './lakewood.mjs';
import longBeach from './long-beach.mjs';
import lynwood from './lynwood.mjs';
import norwalk from './norwalk.mjs';
import paramount from './paramount.mjs';
import picoRivera from './pico-rivera.mjs';
import southGate from './south-gate.mjs';
import torrance from './torrance.mjs';

export default [
  bellflower,
  carson,
  compton,
  downey,
  gardena,
  huntingtonPark,
  lakewood,
  longBeach,
  lynwood,
  norwalk,
  paramount,
  picoRivera,
  southGate,
  torrance,
].sort((a, b) => a.name.localeCompare(b.name));
