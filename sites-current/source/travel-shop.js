export const TRAVEL_HAT=Object.freeze({id:'hat',title:'夕陽旅行帽',price:30,icon:'帽'});

// Legacy saves used "hat" for both ownership and rendering. Leave it
// as ownership; an absent equipped flag retains the old worn appearance.
export const hasTravelHat=state=>state.hat===true;
export const isTravelHatEquipped=state=>hasTravelHat(state)&&state.hatEquipped!==false;

export function setTravelHatEquipped(state,equipped){
 if(!hasTravelHat(state)||typeof equipped!=='boolean'||isTravelHatEquipped(state)===equipped)return false;
 state.hatEquipped=equipped;
 return true;
}
export function buyTravelHat(state){
 if(hasTravelHat(state))return 'owned';
 if(!Number.isFinite(state.coins)||state.coins<TRAVEL_HAT.price)return 'insufficient';
 state.coins-=TRAVEL_HAT.price;
 state.hat=true;
 state.hatEquipped=true;
 return 'purchased';
}
