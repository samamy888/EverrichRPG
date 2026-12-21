// Original fictional departure-control hall. No real floor plan or operating
// layout is reproduced; the kiosks and decorative queue are game scenery.
export function dressTpeCheckpoint({g,box,sign}){
 const c=(...args)=>box(g,...args);
 const ivory=0xd8dcd5,cream=0xe1dfd2,blue=0x587d9a,navy='#264f71',steel=0x849ca4;
 // The foreground stays roofless for the raised third-person camera.
 c(0xb2c6cc,0,2.05,-6.95,22,.09+4,.15);
 for(let i=0;i<11;i++){
  const x=-10+i*2;
  c(cream,x,3.73,-5.50,1.96,.13,3.00);
  c(0x708891,x-.95,2.02,-6.82,.08,4.04,.13);
  c(0xd2e2df,x,2.96,-6.80,1.81,1.26,.08);
  c(0xf6eacb,x,3.63,-5.51,1.53,.031,.12,true);
 }
 c(steel,0,3.72,-3.99,22,.18,.20);
 c(0xf8efdb,0,3.61,-3.89,21.82,.044,.07,true);
 c(0x7393a2,0,.016,-1.39,20.4,.015,.046);
 c(0xaabbaf,0,.016,1.91,20.4,.015,.048);
 for(const [i,x,title] of [[0,-3.9,'01　安檢'],[1,3.8,'02　證照查驗']]){
  c(i?0xd0d6d5:0xd1dad3,x,.012,-4.69,5.62,.014,3.96);
  c(blue,x,2.86,-3.84,5.6,.38,.24);
  sign(g,title,x,2.86,-3.702,3.8,navy);
  for(const side of [-1,1]){
   c(ivory,x+side*2.67,1.38,-3.84,.25,2.75,.30);
   c(steel,x+side*2.67,.07,-3.84,.35,.11,.39);
  }
  for(const dx of [-1.55,0,1.55]){
   const xx=x+dx;
   c(steel,xx,.45,-4.85,1.16,.88,.67);
   c(cream,xx,.92,-4.85,1.24,.13,.75);
   c(blue,xx,1.21,-4.93,.54,.44,.11);
   c(0xc1d8dc,xx,1.22,-4.86,.43,.31,.032);
  }
  for(const lane of [-2.12,2.12]){
   for(const z of [-5.86,-5.09,-4.32])c(steel,x+lane,.36,z,.055,.70,.055);
   c(i?0x859dba:0x6f9a98,x+lane,.65,-5.09,.044,.050,1.55);
  }
  c(i?0x779ab2:0x73a29f,x,.018,-1.12,1.85,.018,.080);
 }
 sign(g,'←　返回報到大廳',-7.9,2.12,-2.21,3.18,navy);
 sign(g,'往中庭、免稅街　→',7.8,2.12,-2.21,3.70,navy);
 for(const x of [-6.8,-.2,6.35]){
  const near=c(0x749296,x,.018,.28,.37,.012,.049);
  const far=c(0x749296,x,.018,.07,.37,.012,.049);
  near.rotation.y=.63;far.rotation.y=-.63;
 }
}
