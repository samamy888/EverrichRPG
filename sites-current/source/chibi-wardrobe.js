import {looks} from './character-looks.js';
const skin=0xffc08c, light=0xf4e5c9;
export function makeExtraWardrobe({T,box,disc,sphere,upper,root,limbs}){
 const wardrobe=new Map();
 for(const [id,look] of Object.entries(looks)){
  if(look.style==='classic')continue;
  const top=new T.Group(),skirt=new T.Group(),feet=[];
  top.name='CHIBI preset · '+id;upper.add(top);root.add(skirt);
  const b=(...a)=>box(top,...a),s=(...a)=>sphere(top,...a);
  const {style,hair,accent,cut,pants,shirt}=look;
  s(hair,0,1.27,-.041,.574,.244,.50);
  if(style==='city'||style==='office'){
   const sweep=s(hair,.053,1.246,.112,.46,.176,.29);sweep.rotation.z=-.27;
   s(hair,-.193,1.16,-.052,.135,.24,.327);
  }
  if(style==='trail'){
   for(let j=-1;j<=1;j++){const lock=s(hair,j*.112,1.323,.047,.23,.172,.237);lock.rotation.z=-.32;}
   b(accent,0,1.153,-.211,.45,.051,.046);
  }
  if(style==='sport'){
   s(hair,0,1.244,-.107,.56,.215,.42);
   b(0xe6c894,0,1.258,.224,.503,.052,.048);
  }
  if(style==='campus'){
   for(const sign of [-1,1])s(hair,sign*.198,1.029,-.079,.187,.38,.356);
   s(hair,-.098,1.231,.095,.39,.18,.30).rotation.z=.26;
   b(accent,-.205,1.165,.196,.091,.03,.032).rotation.z=.32;
  }
  if(style==='office'){
   s(hair,-.02,1.045,-.245,.36,.489,.28);
   s(hair,.205,1.219,-.153,.171,.198,.26);
   for(const x of [-.235,.235])b(0xe3b977,x,.899,.079,.025,.045,.030);
  }
  if(style==='trip'){
   s(hair,0,1.263,-.224,.242,.256,.24);
   s(hair,.12,1.105,-.302,.237,.32,.31).rotation.z=.38;
   s(accent,.063,1.223,-.276,.13,.082,.115);
   s(hair,-.104,1.245,.098,.36,.16,.27).rotation.z=.24;
  }
  if(style==='city'){
   for(const x of [-.116,.116]){
    for(const y of [1.034,1.125])b(0x282e3c,x,y,.264,.141,.018,.021);
    for(const o of [-.063,.063])b(0x282e3c,x+o,1.079,.262,.017,.091,.021);
   }
   b(0x282e3c,0,1.083,.267,.098,.016,.021);
  }
  if(style==='city'||style==='office'){
   b(accent,0,.634,.219,.19,.354,.027);
   for(const side of [-1,1]){
    b(style==='city'?0x8090a0:0xe3c6b3,side*.113,.703,.228,.069,.203,.035).rotation.z=-side*.30;
    b(style==='city'?0x36485d:0xaa8d7c,side*.20,.497,.225,.112,.021,.029);
   }
   b(style==='city'?0xa56963:0xd9aa85,0,.615,.243,.048,.235,.018);
  }else if(style==='trail'||style==='trip'){
   b(accent,0,.628,.228,.029,.351,.022);
   for(const sign of [-1,1])b(accent,sign*.18,.594,.225,.116,.041,.026).rotation.z=sign*.26;
   b(style==='trail'?0x453f37:0xcf8856,0,.624,-.253,.452,.408,.217);
   b(accent,0,.592,-.372,.359,.172,.035);
   for(const x of [-.189,.189])b(style==='trail'?0xa88960:0xf0ac73,x,.654,.218,.042,.313,.031);
  }else{
   b(accent,0,.616,.225,.031,.343,.026);
   const edge=style==='sport'?0xffd9a7:0xf4e4ca;
   b(edge,0,.797,.223,.23,.062,.034);
   for(const sign of [-1,1]){
    const x=sign*.228;
    b(edge,x,.593,.226,.088,.025,.027);
    if(style==='campus')b(0x8d5d56,sign*.035,.714,.247,.072,.047,.02).rotation.z=sign*.35;
   }
  }
  if(cut==='pleats'){
   const hemi=new T.Mesh(new T.CylinderGeometry(.369,.51,1,12),new T.MeshStandardMaterial({color:pants,roughness:.83}));
   hemi.position.y=.413;hemi.scale.set(.72,.191,.62);skirt.add(hemi);
   box(skirt,0x303e54,0,.493,0,.537,.061,.465);
   for(let i=-3;i<=3;i++){
    const x=i*.083,z=.302-Math.abs(x)*.28;
    box(skirt,0x536987,x,.418,z,.021,.139,.015).rotation.z=-i*.033;
   }
   skirt.name='CHIBI · pleated skirt';
  }
  for(const limb of limbs){
   const g=new T.Group();g.name='CHIBI preset leg · '+id;limb.leg.add(g);feet.push(g);
   const p=(...a)=>box(g,...a);
   if(cut==='shorts'||cut==='pleats'){
    if(cut==='shorts'){
     p(pants,0,-.105,0,.245,.209,.264);
     p(accent,0,-.205,.001,.240,.031,.260);
    }
    p(skin,0,-.253,0,.151,.225,.17);
    p(style==='campus'?0xede8d8:0xdcd8ce,0,-.307,0,.164,style==='sport'?.119:.087,.190);
    if(style==='sport')p(shirt,0,-.274,.089,.152,.028,.02);
   }else{
    const wide=cut==='wide'?.272:.229;
    p(pants,0,-.169,0,wide,.338,.252);
    p(style==='city'?0x697989:style==='office'?0x80708e:0xb59a74,
      .087*limb.side,-.16,.126,.014,.309,.012);
    if(cut==='cargo'){
     p(0x776344,limb.side*.123,-.146,.013,.062,.131,.178);
     p(accent,limb.side*.153,-.083,.014,.016,.026,.157);
    }
   }
   const shoe=style==='city'||style==='office'?0x432f38:style==='trail'?0x594a36:style==='campus'?0x533e44:0x576b7b;
   p(style==='city'?0x21252a:light,0,-.374,.044,.247,.044,.300);
   p(shoe,0,-.328,.045,.233,.078,.279);
   if(style==='sport'||style==='trip')p(accent,0,-.289,.088,.105,.016,.095);
  }
  top.visible=false;skirt.visible=false;feet.forEach(o=>{o.visible=false;});
  wardrobe.set(id,{top,skirt,feet});
 }
 return wardrobe;
}
