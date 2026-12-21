import {defineTerminalSpace} from '../engine/terminal-space.js';
import {t1Arrival,t1Bag,t1Meet,tpePoints as p} from './taoyuan-journey.js';

const R=(id,x,z,width,depth,kind,collision=true)=>({id,x,z,width,depth,kind,collision});
const record=(id,floor,bounds,solids,fixtures,map)=>defineTerminalSpace({id,floor,bounds,solids,fixtures,map});
const fixture=(id,x,z,label)=>({id,x,z,label});
// Six catalog groups; 3A/3B and 4A/4B labels describe paired positions on
// the source map, not a claim about the number of physical machines.
const baggageGroups=[
 ['6',-7.3,-28.4,5.5,3.55],['5',-7.35,-22.45,4.52,3.4],
 ['4A／4B',-7.2,-16.75,5.6,4.16],['3A／3B',-7.04,-10.45,5.45,4.11],
 ['2',-7.27,-4.85,4.70,3.32],['1',-7.35,.50,5.22,3.86]
];
export const t1ArrivalCorridorSpace=record(t1Arrival,'2F',{minX:-6.6,maxX:6.6,minZ:-10.6,maxZ:8.3},[
 R('arrival-link',0,4.37,10.4,7.85,'floor',false),
 R('arrival-hall',0,-2.25,13.2,5.4,'floor',false),
 R('inspection-landing',0,-7.77,11.2,5.66,'floor',false),
 R('east-approach',5.9,4.37,1.4,7.85,'wall'),
 R('west-approach',-5.9,4.37,1.4,7.85,'wall'),
 R('east-landing',6.1,-7.77,1,5.66,'wall'),
 R('west-landing',-6.1,-7.77,1,5.66,'wall'),
 R('east-mid-wall',6.5,-2.25,.2,5.4,'wall'),
 R('west-mid-wall',-6.5,-2.25,.2,5.4,'wall'),
 R('inspection-desk',3.96,-7.32,2.2,.65,'desk'),
 ...[-4.95,-1.65].map(z=>R('column-'+z,-4.8,z,.46,.46,'column'))
],[
 fixture('entry',0,2.18,'下機'),fixture('admit',p.admit.x,p.admit.z,'入境查驗（遊戲）'),
 fixture('down',0,-9.7,'往 1F 行李提領')
],{originX:29,originY:26,width:260,height:310,reverseZ:true});

export const t1BaggageSpace=record(t1Bag,'1F',{minX:-11.7,maxX:6.5,minZ:-32.2,maxZ:5.2},[
 R('baggage-floor',-2.6,-13.5,18.2,37.4,'floor',false),
 ...baggageGroups.map(([id,x,z,w,d])=>({...R('belt-'+id,x,z,w,d,'belt'),label:id})),
 R('west-wall',-11.55,-13.5,.26,37.35,'wall'),
 R('east-wall',6.36,-13.5,.26,37.35,'wall'),
 R('end-wall',-2.6,-32.04,18.2,.26,'wall'),
 R('inspection-booth-west',-3.05,3.65,1.85,.83,'desk'),
 R('inspection-booth-east',2.65,3.65,1.85,.83,'desk'),
 ...[-26.3,-19.6,-12.8,-7.8,-1.7].map(z=>R('queue-'+z,4.78,z,1.8,.11,'queue'))
],[
 fixture('bag',p.bag.x,p.bag.z,'遊戲行李 1'),
 fixture('customs',0,4.55,'海關及接機大廳'),
 ...baggageGroups.map(([id,x,z])=>fixture('carousel-'+id,x,z,'行李轉盤 '+id))
],{originX:192,originY:28,width:108,height:346});

export const t1MeetingSpace=record(t1Meet,'1F',{minX:-14,maxX:14,minZ:-5.1,maxZ:5.2},[
 R('meeting-floor',0,.05,28,10.3,'floor',false),
 R('meeting-desk',p.meet.x,-2.42,3.3,.9,'desk'),
 ...[-12.05,-8.95,8.95,12.05].map((x,i)=>R('seat-'+i,x,1.62,2.68,.68,'seat')),
 ...[-10.35,10.35].map((x,i)=>R('finish-'+i,x,-4.64,3.1,.8,'desk')),
 ...[-11.8,-8.1,-4.4,4.4,8.1,11.8].map(x=>R('facade-'+x,x,4.5,3.65,.22,'facade'))
],[
 fixture('meeting',p.meet.x,p.meet.z,'接機資訊'),
 fixture('north-meeting',-9.2,.1,'北會面點（位置示意）'),
 fixture('curb',0,4.4,'往室外路緣')
],{originX:54,originY:28,width:137,height:346});

export const t1ArrivalSpaces=Object.freeze({
 [t1Arrival]:t1ArrivalCorridorSpace,[t1Bag]:t1BaggageSpace,[t1Meet]:t1MeetingSpace
});
