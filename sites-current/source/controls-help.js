const sections=[
 ['電腦',[
  ['移動','WASD 或方向鍵'],
  ['轉鏡頭','J／L 左右轉，I／K 上下看，R 回預設'],
  ['切換人稱','P 切換第一／第三人稱'],
  ['互動','靠近旅客或設施，按 E；走進大門換區'],
  ['地圖','按 M 或點小地圖'],
  ['聊天室','展開聊天室，選「全區」或「同區」；輸入後按 Enter 或點「送出」'],
  ['戰鬥','空白鍵劈砍，Q 放魔法'],
 ]],
 ['手機',[
  ['移動','拖曳左下搖桿'],
  ['轉鏡頭','拖曳右側搖桿，可邊走邊轉'],
  ['切換人稱','點右側鏡頭上方的切換鈕'],
  ['互動','靠近旅客或設施後，點畫面出現的按鈕；走進大門換區'],
  ['地圖','點小地圖或「機場地圖」'],
  ['聊天室','點開聊天室，選「全區」或「同區」；輸入後點「送出」'],
  ['戰鬥','點「劈砍」或「魔法」'],
 ]],
];

export function renderControlsHelp(doc){
 const node=(tag,className,text)=>{
  const el=doc.createElement(tag);
  if(className)el.className=className;
  if(text)el.textContent=text;
  return el;
 };
 const root=node('div','controls-help');
 for(const [label,items] of sections){
  const section=node('section','controls-help-section');
  const list=node('dl','controls-help-list');
  for(const [action,control] of items){
   const row=node('div','controls-help-row');
   row.append(node('dt','',action),node('dd','',control));
   list.append(row);
  }
  section.append(node('h3','',label),list);
  root.append(section);
 }
 return root;
}
