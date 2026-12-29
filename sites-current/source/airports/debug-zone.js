import {oldGateDestination} from './kaohsiung-gates.js';
import {tpeLegacyMrtZone} from './taoyuan-transport.js';

// Production URLs never choose the boot zone. Debug-only URLs retain both
// generations of saved airport aliases for reviewing a room locally.
export function debugRequestedZone(dev,flags){
 return dev===true?tpeLegacyMrtZone(oldGateDestination(flags.get('zone'))):null;
}
