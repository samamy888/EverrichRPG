// Compiled to plain ID sets at Worker bundle time; do not pull 3D/game modules
// into the server artifact.
import {liveAirportRegistry} from '../airports/registry.js';
import {looks} from '../character-looks.js';
import {starterCatalog} from '../starter-kit.js';
import {wardrobeCatalog} from '../paper-doll.js';

export const presenceRoomIds=['starter-island','sea-expedition-cabin-out','sea-expedition-cabin-back',
 ...liveAirportRegistry.values().filter(a=>a.status==='playable').flatMap(a=>Object.keys(a.rooms))];
export const presenceLookIds=Object.keys(looks);
export const presenceWearIds=[...new Set([...starterCatalog,...wardrobeCatalog].map(piece=>piece.id))];
