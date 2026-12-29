// Non-interactive perimeters. Numbers describe game scenery only, not airport
// dimensions or placements of real operating/safety infrastructure.
const view=(kind,{side=-1,offset=0,elevation=0,edge,span=0}={})=>Object.freeze({kind,side,offset,elevation,edge,span});
const apron=opts=>view('apron',opts);
const road=opts=>view('road',{side:1,...opts});
const building=opts=>view('building',opts);
const sheltered=view('shell');
const horizon=opts=>view('roof',opts);
const mrtShell=offset=>view('mrt-station',{side:-1,elevation:-.48,offset});

export const taoyuanBackdrop=Object.freeze({
 plaza:view('tpe-curb',{side:1,edge:9.12,elevation:-.28}),
 transfer:view('rail',{side:-1,elevation:-.7}),
 'tpe-mrt-a12':mrtShell(0),'tpe-mrt-a13':mrtShell(1),t1hall:building(),'tpe-t1-curb':road({side:1,elevation:-.5}),'tpe-t1-departure-control':building(),
 'tpe-t2-public-b1':sheltered,'tpe-t2-public-b2':sheltered,'tpe-t1-public-b1':sheltered,'tpe-t1-public-b2':sheltered,'tpe-t1-public-4f':building(),
 t1a:apron({side:1,offset:7,elevation:-2.30}),t1gates:apron({offset:2,elevation:-.68}),
 t2hall:road({side:1,elevation:-.75}),'tpe-departure-checkpoint':building(), atrium:building(),atriumDeck:building({elevation:-2.1}),
 terminal:building(),gateWalk:apron({offset:2,elevation:-.77}),dPier:apron({offset:-3,elevation:-1.1}),
 'tpe-t1-arrival':sheltered,'tpe-t1-baggage':sheltered,'tpe-t1-meet':sheltered,
 'tpe-arrival-2f':sheltered,'tpe-baggage-1f':sheltered,'tpe-meet-1f':road({side:1,elevation:-.22}),
 north:view('north',{edge:-29,elevation:-1.2,span:64}),
 garden:horizon({elevation:-1.5}),'tpe-public-dining-4f':building({elevation:-1}),'tpe-observation-north-5f':sheltered,observation:apron({elevation:-1.14}),forest:view('forest')
});
export const kaohsiungBackdrop=Object.freeze({
 'khh-curb':view('khh-front',{side:1,elevation:-.40,edge:4.15}),
 'khh-pickup':view('khh-front',{side:1,elevation:-.19,edge:4.43}),
 'khh-arrival':view('khh-front',{side:1,elevation:-.30}),
 'khh-checkin':building({side:1,elevation:-.60}),
 'khh-domestic':view('khh-front',{side:1,elevation:-.21}),
 'khh-departure':sheltered,'khh-arrival-corridor':view('khh-2f-windows',{elevation:-2.62}),'khh-baggage-claim':sheltered,
 'khh-airside-u':apron({elevation:-1.65,offset:14}),
 'khh-east':apron({elevation:-1.45,offset:5}),
 'khh-lounge':apron({elevation:-1.45,offset:-5}),
 'khh-link':view('lookout',{edge:-22.9,elevation:-2.16,offset:5}),
 'sea-expedition-cabin':view('clouds'),
 'sea-breeze-island':view('sea'),
 'khh-tidelight-realm':view('grotto')
});
export const backdropFor=(airport,zone)=>airport?.backdrop?.[zone]??null;
