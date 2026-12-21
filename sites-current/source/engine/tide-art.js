export function buildTideGuardArt({T,g,disc,sphere}){
const tideGuard=new T.Group(),tideShell=new T.Group();tideGuard.add(tideShell);g.add(tideGuard);
disc(tideGuard,0x3d6864,0,.025,0,2.50,.026,1.48);
sphere(tideShell,0x347f87,0,.73,0,1.90,1.30,1.35);
sphere(tideShell,0xbde0cb,0,1.09,-.19,1.53,.53,1.04);
sphere(tideShell,0x4caeac,0,.59,.57,1.02,.65,.58);
for(const side of [-1,1]){
 for(let leg=0;leg<3;leg++){
  const shell=sphere(tideShell,leg%2?0x72a894:0x618993,side*(.83+leg*.062),.27,-.43+leg*.31,.57,.24,.20);
  shell.rotation.z=side*.23;
 }
 sphere(tideShell,0xc48c52,side*.96,.66,.72,.66,.50,.48);
 sphere(tideShell,0xe7b97a,side*1.15,.72,.88,.51,.32,.36);
 sphere(tideShell,0xfff1b5,side*.26,.92,.77,.18,.21,.16,true);
}
return {tideGuard,tideShell};
}
