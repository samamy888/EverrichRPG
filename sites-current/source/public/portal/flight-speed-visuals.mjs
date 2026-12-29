// Presentation-only speed feedback. The gates, player movement, timing and
// score stay in runway-motion/flight-rules, never in this module.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function flightVisualProfile(speed=0,index=0,phase='intro',reduced=false){
 const active=phase==='question'||phase==='feedback'||phase==='takeoff';
 const s=clamp(Number.isFinite(speed)?speed:0,0,356);
 const intensity=active&&!reduced?clamp((s-30)/294,0,1):0;
 const round=clamp(index,0,7)/7;
 return {
  // A much faster foreground than the distant terminal creates parallax.
  // Keep speed in world units/second, bounded and independent of gate rate.
  roadRate:reduced?0:active?s*(.17+.012*round):phase==='intro'?2:0,
  intensity,
  edgeLength:.32+intensity*3.1,
  stripeLength:3.2+intensity*.75,
  // Soft halos (no flashing, camera shake or full-screen motion blur).
  haloOpacity:intensity*.37,
  shoulderOpacity:intensity*.22,
  shoulderLength:1.2+intensity*5.1,
 };
}
// Ground-aligned light trails. All positions use the same world projection;
// the loop clips to the runway end and the 7-unit cadence wraps seamlessly.
export function runwayVisualMarks(offset,profile){
 const phase=((offset%7)+7)%7,out=[];
 for(let k=-4;k<23;k++){
  const z=-136+k*7+phase,a=Math.max(-155,z),
   stripeEnd=Math.min(10,z+profile.stripeLength),
   lightEnd=Math.min(10,z+profile.edgeLength);
  if(stripeEnd>a)for(const x of [-3,3])out.push({kind:'stripe',x,z1:a,z2:stripeEnd,width:.11,y:.06});
  if(lightEnd>a)for(const side of [-1,1]){
   const x=side*9.55;
   out.push({kind:'light',x,z1:a,z2:lightEnd,width:.32,y:.09});
   if(profile.haloOpacity>0)out.push({kind:'halo',x,z1:a,z2:lightEnd,width:.70,y:.075});
  }
  const shoulderZ=z+2.65,shoulderStart=Math.max(-155,shoulderZ),
   shoulderEnd=Math.min(10,shoulderZ+profile.shoulderLength);
  if(profile.shoulderOpacity>0&&shoulderEnd>shoulderStart)
   for(const side of [-1,1])out.push({kind:'shoulder',x:side*10.72,z1:shoulderStart,z2:shoulderEnd,width:.13,y:.09});
 }
 return out;
}
export const markColors=Object.freeze({stripe:'#ccddd7',light:'#a2edf1',halo:'#79dceb',shoulder:'#c2f4f0'});
