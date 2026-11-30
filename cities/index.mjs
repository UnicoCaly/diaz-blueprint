// The city pages, in the order they are listed on the hub and in each page's footer.
// To add a city: copy one of these files, fill it in from the city's own website and
// municipal code, add it here, then run `node scripts/build-cities.mjs` and `node --test`.
import southGate from './south-gate.mjs';
import lynwood from './lynwood.mjs';
import downey from './downey.mjs';
import huntingtonPark from './huntington-park.mjs';

export default [southGate, lynwood, downey, huntingtonPark];
