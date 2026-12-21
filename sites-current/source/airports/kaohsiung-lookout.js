// A game-only apron vignette behind the public windows, not a map of airside.
export function dressKaohsiungLookout({T,g,box,sphere,sign}){
 const put=(...a)=>box(g,...a);
 // The aircraft is below the bridge, offset from the facade so that
 // it remains visible to the game's cutaway camera. No real airside layout.
 put(0x77908a,5,-2.16,-14.9,47,.23,15.5);
 put(0x90989c,5,-2.033,-11.65,47,.05,6);
 put(0xbbc6be,5,-1.98,-9.60,46,.018,.075);
 for(let i=0;i<18;i++)put(0xcbc1a2,-15+i*2.5,-1.998,-13.02,1.12,.013,.066);
 for(let i=0;i<4;i++)put(0xa8b7b2,-12+i*8.0,-1.14,-4.88,.26,1.82,.49);
 put(0x72abb2,10.16,.40,-4.50,.22,.80,.22);
 put(0x395c6a,10.16,.846,-4.47,.47,.106,.32);
 put(0xd7b889,10.16,.912,-4.47,.23,.041,.15).name='KHH LOOKOUT · stamp pad';
 const board=sign(g,'賞機窗  PLANE SPOTTING',10.94,2.59,-4.96,3.05,'#254d59');
 board.scale.y=.70;
 const jet=new T.Group();jet.name='KHH LOOKOUT · taxiing aircraft';g.add(jet);
 const body=0xe8eee8,wing=0xd0dfdc,accent=0x3c8d8a;
 sphere(jet,body,0,.63,0,4.65,.69,.72);
 sphere(jet,0x325560,1.61,.785,0,.51,.159,.49);
 for(const z of [-.332,.332]){
  for(let i=0;i<10;i++)box(jet,0x486975,1.12-i*.23,.737,z,.107,.095,.035);
  box(jet,accent,-.032,.540,z,2.71,.049,.042);
 }
 for(const side of [-1,1]){
  const z=side*.87;
  const main=box(jet,wing,-.30,.47,z,1.08,.086,1.83);main.rotation.y=side*.36;
  const small=box(jet,wing,-1.67,.79,side*.46,.55,.057,.92);small.rotation.y=side*.32;
  sphere(jet,accent,-.012,.36,side*.74,.61,.28,.27);
  sphere(jet,0x48545a,-.24,.133,side*.31,.25,.24,.155);
 }
 sphere(jet,0x48545a,1.36,.12,0,.22,.22,.17);
 const fin=box(jet,accent,-1.65,.94,0,.45,.62,.088);fin.rotation.z=.37;
 let phase=0;
 const position=t=>-17+(t*2.40+phase)%48;
 const animate=t=>jet.position.set(position(t),-2.00,-10.75);
 return {
  replay(t){
   const x=position(t);
   if(x<3.8||x>18.4)phase=(21.7-t*2.40%48+48)%48;
   animate(t);
  },
  animate
 };
}
