// All speeds are arcade values, not real aircraft operating parameters.
export const rules=Object.freeze({start:100,correct:32,wrong:28,timeout:28,minimum:30,takeoff:184,max:356,rounds:8,seconds:12});
export const sampleBank=[
 {question:'昇恆昌的英文品牌名稱是什麼？',options:['EVER RICH','EVA AIR','SKY TEAM'],answer:0,explanation:'昇恆昌的英文品牌是 EVER RICH。',source:'公開品牌名稱'},
 {question:'旅客在免稅店詢問商品時，最好的第一步是？',options:['先推薦最貴的商品','了解旅客的需求','直接請旅客結帳'],answer:1,explanation:'先確認需求，再提供合適的商品資訊。',source:'一般服務觀念'},
 {question:'收到不明寄件人要求輸入公司密碼的郵件，應該怎麼做？',options:['直接輸入密碼','轉寄給所有同仁','不要點連結，依公司流程通報'],answer:2,explanation:'可疑連結可能是釣魚攻擊，應透過可信管道確認。',source:'一般資安觀念'},
 {question:'旅客問免稅商品的入境限制，哪一種回答最合適？',options:['各國規定都相同','查詢目的地的官方最新規定','所有商品都不限量'],answer:1,explanation:'各地海關規定可能不同，須確認目的地的最新官方資訊。',source:'一般旅客服務觀念'},
 {question:'處理含有旅客個人資料的文件時，應該？',options:['只讓必要且獲授權的人存取','傳到公開聊天室','拍照留在私人相簿'],answer:0,explanation:'個資只應在必要且獲授權的範圍內處理。',source:'一般隱私保護觀念'},
 {question:'同仁不確定某項公司制度時，最恰當的作法是？',options:['憑印象回答','參考很久以前的聊天紀錄','查核最新版正式規範或詢問權責單位'],answer:2,explanation:'以現行正式資訊為準，不確定的事項應查證。',source:'一般知識管理觀念'},
 {question:'遇到旅客詢問不熟悉的商品，應該如何回覆？',options:['先查資料，必要時請同仁協助','隨意猜測商品功能','忽略旅客'],answer:0,explanation:'不確定時查證或尋求協助，比提供錯誤資訊更好。',source:'一般服務觀念'},
 {question:'知識庫資料已更新，舊版內容應如何處理？',options:['新舊內容混用','依權責確認版本，優先採用有效版本','繼續只相信舊版'],answer:1,explanation:'版本與來源是正確使用知識庫的重要依據。',source:'一般知識管理觀念'}
];
export function validateBank(input){
 const data=Array.isArray(input)?input:input?.questions;
 if(!Array.isArray(data)||data.length<rules.rounds||data.length>500)throw new Error('題庫須包含 8～500 題');
 return data.map((q,i)=>{
  const safe=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
  if(!q||!safe(q.question,220)||!Array.isArray(q.options)||q.options.length<2||q.options.length>3||!q.options.every(v=>safe(v,150))||new Set(q.options.map(v=>v.trim())).size!==q.options.length||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length||!safe(q.explanation,500)||!safe(q.source,200))throw new Error('第 '+(i+1)+' 題格式不符，請確認題目、2–3 個選項、答案索引、解析、來源');
  const category=typeof q.category==='string'?q.category.trim().slice(0,40):'';
  let sourceUrl='';if(typeof q.sourceUrl==='string'&&q.sourceUrl.length<=1000){try{const url=new URL(q.sourceUrl);if(url.protocol==='https:'&&!url.username&&!url.password)sourceUrl=url.href}catch{}}
  return {question:q.question.trim(),options:q.options.map(v=>v.trim()),answer:q.answer,explanation:q.explanation.trim(),source:q.source.trim(),...(category?{category}:{}),...(sourceUrl?{sourceUrl}:{})};
 });
}
export function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function makeFlight(bank,random=Math.random){
 const valid=validateBank(bank),pool=shuffle(valid,random),groups=new Map();
 for(const question of pool){if(question.category){const group=groups.get(question.category)||[];group.push(question);groups.set(question.category,group)}}
 // Ensure a broad mix when a curated topic supplies multiple categories.
 const selected=[];if(groups.size>=2&&groups.size<=rules.rounds){const ordered=shuffle([...groups.values()],random);while(selected.length<rules.rounds&&ordered.some(g=>g.length)){for(const group of ordered){if(group.length&&selected.length<rules.rounds)selected.push(group.shift())}}}
 const questions=shuffle(selected.length===rules.rounds?selected:pool.slice(0,rules.rounds),random).map(q=>{const choices=shuffle(q.options.map((text,i)=>({text,correct:i===q.answer})),random);return {...q,options:choices.map(v=>v.text),answer:choices.findIndex(v=>v.correct)}});
 return {questions,index:0,speed:rules.start,answers:[],outcome:null};
}
export function answerFlight(flight,choice){
 if(flight.outcome||flight.index>=flight.questions.length)return flight;
 const q=flight.questions[flight.index],miss=choice===null;
 if(!miss&&(!Number.isInteger(choice)||choice<0||choice>=q.options.length))return flight;
 const correct=!miss&&choice===q.answer,change=correct?rules.correct:-(miss?rules.timeout:rules.wrong);
 const speed=Math.max(0,Math.min(rules.max,flight.speed+change)),index=flight.index+1;
 const outcome=speed<=rules.minimum?'stalled':index===flight.questions.length?(speed>=rules.takeoff?'success':'short'):null;
 return {...flight,index,speed,outcome,answers:[...flight.answers,{...q,choice,correct,change:speed-flight.speed,speed}]};
}
