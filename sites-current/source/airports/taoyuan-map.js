import {tpeA12,tpeA13} from './taoyuan-transport.js';
import {t1PublicB1,t1PublicB2,t1Public4F} from './taoyuan-t1-public-levels.js';
import {t1Curb} from './taoyuan-t1-curb.js';
import {t1Control} from './tpe-t1-journey.js';
import {t1Arrival,t1Bag,t1Meet,tpeCheckpoint} from './taoyuan-journey.js';
import {tpePublicDining,tpeNorthDeck,tpeSouthDeck,t2PublicB1,t2PublicB2} from './taoyuan-public-upper.js';
const stations=[
 [t2PublicB1,148,474,'二航 B1','t2'],[t2PublicB2,211,474,'二航 B2 機捷','t2'],
 [t1PublicB1,118,148,'B1 公共區','t1'],[t1PublicB2,65,184,'B2 機捷連通','t1'],[t1Public4F,185,143,'一航 4F','t1'],
 ['plaza',78,250,'3F 下車區','hub'],[tpeA12,58,171,'A12 機捷','t1'],[tpeA13,244,198,'A13 機捷','t2'],
 ['t1hall',78,107,'1F 報到','t1'],[t1Control,177,111,'3F 出境安檢','t1'],['t1gates',78,54,'B 區候機','t1'],['t1a',182,54,'A 區候機','t1'],[t1Curb,177,169,'一航 1F 室外','t1'],
 ['t2hall',241,250,'報到大廳','t2'],[tpeCheckpoint,355,282,'出境安檢','t2'],['atrium',241,310,'中央免稅中庭','t2'],
 ['atriumDeck',112,365,'4F 中庭上層','t2'],['terminal',241,365,'中央免稅中庭（舊存檔）','t2'],
 ['gateWalk',241,423,'C 區候機','t2'],['dPier',364,423,'D 區候機','t2'],
 [t1Arrival,58,582,'一航入境','t1'],[t1Bag,190,582,'一航行李','t1'],[t1Meet,332,582,'一航接機','t1'],
 ['tpe-arrival-2f',58,527,'2F 入境走廊','t2'],['tpe-baggage-1f',190,527,'1F 行李提領','t2'],['tpe-meet-1f',332,527,'1F 接機大廳','t2'],
 ['north',364,480,'三航北廊','t3'],['garden',322,136,'4F 空中花園','upper'],
 [tpePublicDining,275,109,'4F 公共餐飲','upper'],[tpeNorthDeck,276,63,'5F 北側觀景台','upper'],[tpeSouthDeck,365,63,'5F 南側觀景台','upper'],['forest',106,468,'霧林秘境','secret']
];
const edgePath={
 'gateWalk:terminal':'M241 401V389',
 'garden:terminal':'M322 156V340Q322 365 285 365',
 'garden:gateWalk':'M345 156V386Q345 404 327 404H283Q265 404 265 412',
 'atrium:atriumDeck':'M210 310H135Q112 310 112 333V347',
 'forest:terminal':'M211 378Q193 388 179 415L133 454',
 [tpeA12+':t1hall']:'M58 151V120H78',
 [tpeA13+':t2hall']:'M244 214V237',
 'plaza:t2hall':'M123 250H195',
};
export const taoyuanMapLayout=Object.freeze({
 stations:Object.freeze(stations),edgePath:Object.freeze(edgePath),viewBox:'0 0 420 614',
 mapLabel:'桃機探索．遊戲示意圖',
 districts:[[16,12,222,126,'wm-t1'],[180,204,237,247,'wm-t2'],[251,23,151,145,'wm-upper'],[315,457,101,54,'wm-t3']],
 labels:[[27,31,'T1 第一航廈'],[193,226,'T2 第二航廈'],[264,47,'T2 樓層']],
 hiddenStations:['terminal'],legacyHidden:['terminal','atriumDeck','t1a'],secret:'forest',secretAccess:'atrium'
});
