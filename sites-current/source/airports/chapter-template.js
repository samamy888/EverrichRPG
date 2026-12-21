// Generic two-room chapter scaffold. This is NOT registered in the live game.
// Duplicate the DATA pack, not game.js. The numbers below are placeholders.
import {door} from '../engine/passages.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';
export function makeSampleChapter(){
 const a='sample-hall',b='sample-concourse';
 const bounds={minX:-8,maxX:8,minZ:-4.4,maxZ:4.4};
 return {
  id:'sample',code:'DEMO',label:'測試機場',status:'playable',entryZone:a,x:88,y:193,
  rooms:{
   [a]:{
    title:'示範報到大廳',tag:'CHECK-IN',template:'terminal',bounds,spawn:{x:-2,z:.25,yaw:Math.PI/2},
    style:{frame:0x688f9a,floor:0xb8c5c6,clearHeight:4.4},
    fixtures:[{type:'counter',x:-2,z:-3.57,label:'報到'},{type:'bench',x:3,z:-3.66}],
    blocks:[{minX:-2.78,maxX:-1.22,minZ:-4.02,maxZ:-3.12}],
    points:[{x:-2,z:-2.56,id:'notice',h:'查看報到資訊',body:'這是共用航廈底層的示範櫃台。'}],
    crowd:[walk(-5,1.2,4,1.2,1),wait(3,-1.0,Math.PI,2),clerk(-2,-4.1,'airport')]
   },
   [b]:{
    title:'示範候機廊',tag:'GATES',template:'concourse',bounds,spawn:{x:-5,z:.25,yaw:Math.PI/2},
    fixtures:[{type:'directory',x:0,z:-3.63,label:'候機區'},{type:'bench',x:3,z:-3.58}],
    blocks:[{minX:2.12,maxX:3.88,minZ:-4.04,maxZ:-3.18}],
    crowd:[walk(-6,1.1,6,1.1,1),wait(5.12,-2.1,Math.PI)],
    belts:[{minX:-5.7,maxX:5.7,minZ:2.15,maxZ:3.55,dir:1,speed:1.8,surfaceY:.10,label:'往候機席'}]
   }
  },
  doors:{
   [a]:[door(a,b,7.84,1)],
   [b]:[door(b,a,-7.84,-1)]
  },
  map:{
   viewBox:'0 0 320 165',mapLabel:'示範地圖・非實景',
   stations:[[a,80,83,'報到大廳','t2'],[b,240,83,'候機廊','t2']],
   districts:[[15,17,290,117,'wm-t2']],labels:[[28,39,'DEMO 示範機場']]
  }
 };
}
