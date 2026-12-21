// Keep circulation legible with small cues over one restrained stone finish.
export const khhCalmFloorZones=Object.freeze(['khh-checkin','khh-departure']);
export function dressKhhCalmFloor({T,g,room,own,texture},{checkinBands=false}={}){
 const b=room.bounds, w=b.maxX-b.minX, d=b.maxZ-b.minZ;
 const columns=Math.round(w/2.0), rows=Math.round(d/2.0);
 const map=texture(1152,512,(a,W,H)=>{
  const cw=W/columns,ch=H/rows;
  const shades=checkinBands?['#e1e4de','#dce2dd','#e6e8e2','#e2e6e1']:['#c8c8c1','#c7c7c0','#c9c9c2','#c8c9c2'];
  a.fillStyle=checkinBands?'#cdd2cd':'#bdbfb8';a.fillRect(0,0,W,H);
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
   a.fillStyle=shades[(x*17+y*3+x*y)%4];
   a.fillRect(x*cw+.5,y*ch+.5,cw-1,ch-1);
  }
  if(checkinBands){
   // Soft reflected strips baked into the stone finish; not mirror reflections.
   for(let i=0;i<13;i++){
    const x=(i+.5)*W/13, sw=W/21;
    const sheen=a.createLinearGradient(x-sw/2,0,x+sw/2,0);
    sheen.addColorStop(0,'#ffffff00');sheen.addColorStop(.5,'#ffffff70');sheen.addColorStop(1,'#ffffff00');
    a.fillStyle=sheen;
    for(const [top,depth] of [[.02,.17],[.33,.31],[.80,.17]])a.fillRect(x-sw/2,H*top,sw,H*depth);
   }
   // Flush bands built into the same map; no overlays across doors.
   for(const [start,width] of [[.20,.11],[.67,.115]]){
    a.fillStyle='#778995';a.fillRect(0,H*start,W,H*width);
    a.fillStyle='#95a5ad';a.fillRect(0,H*start+3,W,H*width-6);
    a.fillStyle='#778995';
    for(let x=1;x<columns;x++)a.fillRect(x*cw,H*start,1,H*width);
   }
  }
 });
 const floor=new T.Mesh(own(new T.PlaneGeometry(w+.32,d+.32)),own(new T.MeshStandardMaterial({map,roughness:checkinBands?.35:.82})));
 floor.rotation.x=-Math.PI/2;
 floor.position.set((b.minX+b.maxX)/2,.001,(b.minZ+b.maxZ)/2);
 floor.name=checkinBands?'KHH 3F · slate-banded stone':'KHH · quiet stone flooring';g.add(floor);
 return floor;
}
