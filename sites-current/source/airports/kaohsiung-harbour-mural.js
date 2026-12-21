// Original continuous Kaohsiung-inspired panorama; not a photo or a surveyed skyline.
export const khh2fMuralBand=Object.freeze({side:-1,minZ:-12.225,maxZ:.375,firstBay:5,lastBay:8});
export function paintKhhHarbourMural(c,w,h){
 const X=n=>n*w,Y=n=>n*h;
 const poly=(fill,points)=>{
  c.beginPath();c.moveTo(X(points[0][0]),Y(points[0][1]));
  for(const [x,y] of points.slice(1))c.lineTo(X(x),Y(y));
  c.closePath();c.fillStyle=fill;c.fill();
 };
 const line=(color,size,points)=>{
  c.beginPath();c.moveTo(X(points[0][0]),Y(points[0][1]));
  for(const [x,y] of points.slice(1))c.lineTo(X(x),Y(y));
  c.strokeStyle=color;c.lineWidth=size*h;c.stroke();
 };
 const sky=c.createLinearGradient(0,0,0,Y(.98));
 sky.addColorStop(0,'#0c5479');sky.addColorStop(.49,'#3899b1');sky.addColorStop(.62,'#a6e2df');sky.addColorStop(1,'#105271');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 // Sun over a pair of hills and a low harbour skyline.
 c.fillStyle='#fce7ae';c.beginPath();c.ellipse(X(.718),Y(.35),Y(.134),Y(.134),0,0,Math.PI*2);c.fill();
 poly('#68bdc5',[[0,.53],[.058,.43],[.112,.49],[.174,.33],[.234,.47],[.298,.53],[.364,.44],[.43,.54],[.56,.51],[.655,.47],[.80,.56],[.9,.50],[1,.49],[1,.64],[0,.64]]);
 poly('#347e98',[[0,.61],[.12,.54],[.175,.49],[.24,.57],[.34,.61],[.413,.56],[.49,.59],[.59,.57],[.71,.60],[.84,.55],[1,.58],[1,.66],[0,.66]]);
 // Cool, graphic skyline: a sculpted split tower, warehouses, and cranes.
 for(let i=0;i<30;i++){
  const x=.042+i*.0307,b=.638, height=.035+(i*17%31)*.0021;
  if(i>9&&i<15||i===21||i===22)continue;
  c.fillStyle=['#2b6f88','#1b5575','#4b9cb2'][i%3];c.fillRect(X(x),Y(b-height),X(.016+(i%4)*.002),Y(height));
  c.fillStyle='#b4e6dc';for(let j=0;j<3;j++)c.fillRect(X(x+.003+j*.004),Y(b-height+.016),X(.0016),Y(.008));
 }
 poly('#174c70',[[.635,.638],[.635,.463],[.646,.463],[.646,.369],[.654,.369],[.654,.296],[.658,.269],[.662,.309],[.662,.369],[.671,.369],[.671,.462],[.682,.462],[.682,.638]]);
 line('#b1e9e8',.004,[[.652,.365],[.652,.485],[.644,.493],[.644,.638]]);
 line('#70c8d3',.006,[[.664,.344],[.664,.497],[.672,.503],[.672,.636]]);
 for(const x of [.157,.23,.842,.906]){
  line('#14455e',.009,[[x,.640],[x,.493],[x+.039,.457]]);
  line('#cceddc',.004,[[x-.016,.498],[x+.039,.457],[x+.043,.515]]);
  line('#24556e',.003,[[x+.039,.458],[x+.039,.578]]);
 }
 // A ferry crossing a quiet wake. Keep the horizon unbroken along the full wall.
 poly('#e7e6cb',[[.350,.682],[.415,.682],[.405,.707],[.360,.707]]);
 poly('#f7edcc',[[.359,.682],[.366,.655],[.393,.655],[.404,.682]]);
 line('#276d87',.009,[[.371,.665],[.392,.665]]);
 line('#bdf5ed',.006,[[0,.650],[.17,.648],[.29,.652],[.49,.647],[.64,.650],[.84,.646],[1,.651]]);
 for(let i=0;i<62;i++){
  const x=((i*137)%1024)/1024,y=.684+((i*59)%240)/800,span=.010+(i%9)*.006;
  line(i%4?'#67b9c5':'#b9ebe2',i%6===0?.005:.0028,[[x,y],[Math.min(.999,x+span),y]]);
 }
 line('#a2f1df',.007,[[.21,.742],[.303,.719],[.362,.707]]);
 line('#61d6d7',.003,[[.188,.760],[.295,.727],[.356,.711]]);
 line('#80d1cb',.005,[[0,.926],[.156,.888],[.33,.930],[.50,.901],[.62,.932],[.8,.892],[1,.935]]);
 c.fillStyle='#093f64';c.fillRect(0,Y(.963),w,Y(.037));
}
