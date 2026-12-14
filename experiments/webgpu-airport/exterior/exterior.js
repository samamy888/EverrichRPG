import * as T from 'three/webgpu';
import data from './terminal2-main-outline.json';
const $=q=>document.querySelector(q), plan=$('#plan'), panel=$('#model'), status=$('#status');
$('#size').textContent='約 '+data.boundingRectangleM.map(Math.round).join(' × ')+' 公尺';
const svgns='http://www.w3.org/2000/svg';
const svg=(tag,attrs)=>{const n=document.createElementNS(svgns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);plan.append(n);return n;};
for(let i=25;i<300;i+=25){svg('path',{d:'M '+i+' 0 V 300 M 0 '+i+' H 300',stroke:'#274552','stroke-width':'.6'});}
const scale=1.05;
svg('polygon',{points:data.vertices.map(([e,n])=>[150+e*scale,146-n*scale].join(',')).join(' '),fill:'#315c60',stroke:'#82e7d0','stroke-width':'2','stroke-linejoin':'round'});
svg('path',{d:'M 266 63 L 266 35 L 261 43 M 266 35 L 271 43',stroke:'#dcf5ef',fill:'none','stroke-width':'1.5'});
svg('text',{x:266,y:28,fill:'#dcf5ef','font-size':'11','text-anchor':'middle'}).textContent='北';
svg('path',{d:'M 24 260 v 7 H 76.5 v -7',stroke:'#f7d78d',fill:'none','stroke-width':'1.5'});
svg('text',{x:50,y:281,fill:'#f7d78d','font-size':'11','text-anchor':'middle'}).textContent='50 m';
const buttons=[$('#left'),$('#right'),$('#reset')];for(const b of buttons)b.disabled=true;
let angle=.86,drag=null;
let r;
async function renderVolume(force=false){
 const scene=new T.Scene();scene.background=new T.Color(0x102a37);
 const shape=new T.Shape(data.vertices.map(([x,n])=>new T.Vector2(x,n)));
 const outline=new T.ExtrudeGeometry(shape,{depth:14,bevelEnabled:false});outline.rotateX(-Math.PI/2);
 scene.add(new T.Mesh(outline,[new T.MeshStandardMaterial({color:0x889a91,roughness:.92}),new T.MeshStandardMaterial({color:0x597783,roughness:.88})]));
 const edge=new T.LineSegments(new T.EdgesGeometry(outline),new T.LineBasicMaterial({color:0xb4e9d9}));scene.add(edge);
 const grid=new T.GridHelper(350,14,0x62838a,0x294b59);grid.position.y=-.4;scene.add(grid);
 const light=new T.DirectionalLight(0xffedba,2.4);light.position.set(100,145,65);scene.add(light,new T.HemisphereLight(0xe5fff8,0x53759a,1.7));
 const cam=new T.OrthographicCamera(-140,140,120,-120,.1,1000);
 r=new T.WebGPURenderer({antialias:true,forceWebGL:force});
 await r.init();
 const draw=()=>{
  const a=panel.clientWidth/Math.max(1,panel.clientHeight), half=Math.max(117,127/a);
  cam.left=-half*a;cam.right=half*a;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();
  cam.position.set(Math.cos(angle)*271,198,Math.sin(angle)*271);cam.lookAt(0,-2,0);
  r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.setSize(panel.clientWidth,panel.clientHeight);r.render(scene,cam);
 };
 r.onDeviceLost=()=>{if(!force){r.dispose();renderVolume(true).catch(unavailable);}else unavailable();};
 panel.replaceChildren(r.domElement);draw();
 status.textContent=r.backend.isWebGPUBackend?'WebGPU':'WebGL 2';
 window.onresize=draw;
 const rotate=n=>{angle+=n;draw();};
 for(const [i,b] of buttons.entries()){b.disabled=false;b.onclick=i===2?()=>{angle=.86;draw()}:()=>rotate(i===0?-.25:.25);}
 panel.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.16:.16);}};
 panel.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX};panel.setPointerCapture(e.pointerId);};
 panel.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;drag.x=e.clientX;rotate(dx*.014);};
 panel.onpointerup=panel.onpointercancel=panel.onlostpointercapture=()=>{drag=null;};
}
function unavailable(){
 status.textContent='3D 裝置不可用';panel.textContent='目前的瀏覽器無法開啟量體；仍可核對左側公尺比例的平面圖。';
 for(const b of buttons)b.disabled=true;
}
renderVolume().catch(unavailable);
