// Excel OOXML question banks: read only relevant worksheet data and never execute formulas.
// Browser-native ZIP decompression; no network or third-party code needed.
import {validateBank,rules} from './flight-rules.mjs?v=210';
import {excelTemplateBase64} from './excel-template-data.mjs?v=210';

export const excelTemplateFilename='知識庫RPG_題庫範例.xlsx';
export const excelMime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const excelMaxBytes=5*1024*1024;
const maxExpanded=16*1024*1024;
const maxFiles=1200;
const utf8=new TextDecoder('utf-8',{fatal:true});
const zipErr=()=>new Error('不是有效的 Excel .xlsx 檔案，請下載範本並另存為 .xlsx');
const tooBig=()=>new Error('Excel 檔案過大或內容異常，請精簡為 8–500 題');
const badXml=()=>new Error('Excel 工作表或文字資料格式不符');

function asBytes(input){
 if(input instanceof ArrayBuffer)return new Uint8Array(input);
 if(ArrayBuffer.isView(input))return new Uint8Array(input.buffer,input.byteOffset,input.byteLength);
 return null;
}

function crc32(bytes){
 let c=0xffffffff;
 for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}
 return (c^0xffffffff)>>>0;
}

function openZip(bytes){
 if(!bytes||bytes.byteLength<22||bytes.byteLength>excelMaxBytes)throw tooBig();
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=o=>d.getUint16(o,true),u32=o=>d.getUint32(o,true);
 let end=-1;
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){
  if(u32(i)===0x06054b50&&i+22+u16(i+20)===bytes.length){end=i;break}
 }
 if(end<0||u16(end+4)!==0||u16(end+6)!==0||u16(end+8)!==u16(end+10))throw zipErr();
 const count=u16(end+10),size=u32(end+12),start=u32(end+16);
 if(!count||count>maxFiles||start+size!==end)throw zipErr();
 const files=new Map();let p=start;
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)throw zipErr();
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),packed=u32(p+20),expanded=u32(p+24);
  const nlen=u16(p+28),elen=u16(p+30),clen=u16(p+32),offset=u32(p+42);
  if(p+46+nlen+elen+clen>end||u16(p+34)!==0||flags&1||offset+30>start||u32(offset)!==0x04034b50)throw zipErr();
  const name=utf8.decode(bytes.subarray(p+46,p+46+nlen));
  const localN=u16(offset+26),localE=u16(offset+28),dataOffset=offset+30+localN+localE;
  if(dataOffset+packed>start||u16(offset+8)!==method||utf8.decode(bytes.subarray(offset+30,offset+30+localN))!==name||files.has(name)||name.includes('\\')||name.split('/').includes('..'))throw zipErr();
  files.set(name,{packed,expanded,method,crc,dataOffset});
  p+=46+nlen+elen+clen;
 }
 if(p!==end||!files.has('xl/workbook.xml'))throw zipErr();
 let total=0;
 return {
  has:name=>files.has(name),
  async text(name){
   const entry=files.get(name);if(!entry)throw badXml();
   const {packed,expanded,method,crc,dataOffset}=entry;
   if(expanded>maxExpanded||total+expanded>maxExpanded)throw tooBig();
   let data=bytes.subarray(dataOffset,dataOffset+packed);
   if(method===8){
    let stream;try{stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))}catch{throw new Error('此瀏覽器無法解壓 Excel，請使用最新版 Chrome、Edge 或 Safari')}
    const reader=stream.getReader();let n=0;const chunks=[];
    try{
     for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>expanded||n>maxExpanded)throw tooBig();chunks.push(value)}
    }catch(error){await reader.cancel().catch(()=>{});throw error}
    data=new Uint8Array(n);let off=0;for(const chunk of chunks){data.set(chunk,off);off+=chunk.length}
   }else if(method!==0)throw zipErr();
   if(data.length!==expanded||crc32(data)!==crc)throw zipErr();
   total+=data.length;const xml=utf8.decode(data);
   if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw badXml();
   return xml;
  }
 };
}

// Most Excel XML is simple and may have arbitrary namespace prefixes. Extract
// only standard local tag names, then decode XML entities in plain cell text.
const tagName=n=>'(?:[A-Za-z_][\\w.-]*:)?'+n;
function blocks(xml,name){
 const tag=tagName(name);
 const re=new RegExp('<'+tag+'(?=[\\s/>])([^<>]*?)(?:\\/\\s*>|>([\\s\\S]*?)<\\/'+tag+'\\s*>)','g');
 return Array.from(xml.matchAll(re),m=>({attrs:m[1],body:m[2]||''}));
}
function decodeXml(value){
 return value.replace(/&(?:amp|lt|gt|quot|apos|#(?:x[0-9a-fA-F]+|[0-9]+));/g,e=>{
  if(e==='&amp;')return '&';if(e==='&lt;')return '<';if(e==='&gt;')return '>';if(e==='&quot;')return '"';if(e==='&apos;')return "'";
  const n=e[2]==='x'?parseInt(e.slice(3,-1),16):parseInt(e.slice(2,-1),10);
  if(!Number.isFinite(n)||n>0x10ffff||(n>=0xd800&&n<=0xdfff))throw badXml();
  return String.fromCodePoint(n);
 });
}
function attr(attrs,name){
 const entries=Array.from(attrs.matchAll(/(?:^|\s)([A-Za-z_][\w.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g));
 const m=entries.find(e=>e[1]===name)||entries.find(e=>e[1].split(':').at(-1)===name);
 return m?decodeXml(m[2]??m[3]):'';
}
function textNode(xml){
 return decodeXml(xml.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')).replace(/_x([0-9a-fA-F]{4})_/g,(_,p)=>String.fromCharCode(parseInt(p,16)));
}
function richText(xml){
 // Phonetic guide runs (Excel East Asian sheets) aren't actual cell text.
 xml=xml.replace(new RegExp('<'+tagName('rPh')+'(?=[\\s>])[^>]*>[\\s\\S]*?<\\/'+tagName('rPh')+'\\s*>','g'),'');
 return blocks(xml,'t').map(b=>textNode(b.body)).join('');
}
function normalizePart(target){
 const parts=(target.startsWith('/')?target.slice(1):'xl/'+target).split('/');
 const out=[];for(const p of parts){if(!p||p==='.')continue;if(p==='..'){if(!out.length)throw badXml();out.pop()}else out.push(p)}
 const path=out.join('/');if(!path.startsWith('xl/')||!path.endsWith('.xml'))throw badXml();return path;
}

async function worksheet(zip){
 const workbook=await zip.text('xl/workbook.xml');
 const sheets=blocks(workbook,'sheet').map(b=>({name:attr(b.attrs,'name'),id:attr(b.attrs,'r:id')||attr(b.attrs,'id'),state:attr(b.attrs,'state')}));
 // Prefer the clearly named data sheet; otherwise first visible sheet.
 const shown=sheets.filter(s=>s.state!=='hidden'&&s.state!=='veryHidden');
 const main=shown.find(s=>['題庫','questions','questionbank','bank'].includes(s.name.trim().toLowerCase().replace(/\s/g,'')))||shown[0];
 if(!main)throw new Error('找不到可匯入的題庫工作表');
 const rels=await zip.text('xl/_rels/workbook.xml.rels');
 const rel=blocks(rels,'Relationship').find(b=>attr(b.attrs,'Id')===main.id&&attr(b.attrs,'Type').endsWith('/worksheet')&&attr(b.attrs,'TargetMode')!=='External');
 if(!rel)throw badXml();
 const xml=await zip.text(normalizePart(attr(rel.attrs,'Target')));
 let shared=[];
 const sharedRel=blocks(rels,'Relationship').find(b=>attr(b.attrs,'Type').endsWith('/sharedStrings')&&attr(b.attrs,'TargetMode')!=='External');
 const stringsPath=sharedRel?normalizePart(attr(sharedRel.attrs,'Target')):'xl/sharedStrings.xml';
 if(zip.has(stringsPath)){const s=await zip.text(stringsPath);shared=blocks(s,'si').map(b=>richText(b.body))}
 const data=blocks(xml,'sheetData')[0];if(!data)throw badXml();
 const rows=[];let guessed=0;
 for(const row of blocks(data.body,'row')){
  const rowNum=Number(attr(row.attrs,'r'))||guessed+1;guessed=rowNum;
  const values=[];let prior=-1;const invalid=new Set();
  for(const c of blocks(row.body,'c')){
   const ref=attr(c.attrs,'r').match(/^([A-Z]+)[0-9]+$/i);
   const index=ref?[...ref[1].toUpperCase()].reduce((n,z)=>n*26+z.charCodeAt(0)-64,0)-1:prior+1;
   prior=index;if(index<0||index>16383)throw badXml();
   const type=attr(c.attrs,'t'),value=blocks(c.body,'v')[0]?.body??'';
   let cell='';
   if(type==='inlineStr')cell=richText(c.body);
   else if(type==='s'){
    const n=Number(value);if(!Number.isSafeInteger(n)||n<0||n>=shared.length||!value.trim())throw badXml();cell=shared[n]
   }else if(type==='e')invalid.add(index);
   else if(type==='b')cell=value==='1'?'TRUE':'FALSE';
   else cell=textNode(value);
   if(blocks(c.body,'f').length)invalid.add(index);
   if(cell!==''||invalid.has(index))values[index]=cell.trim();
  }
  if(values.some(v=>v!==undefined&&v!=='')||invalid.size)rows.push({number:rowNum,values,invalid});
  if(rows.length>530)throw tooBig();
 }
 return rows;
}

const headerKey=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\s_\-()（）:：]/g,'').replace(/（選填）|選填|optional/g,'');
const aliases={
 question:['題目','題幹','問題','題目名稱','question','title','prompt'],
 optionA:['選項a','a選項','a','答案a','optiona','choicea','option1','選項1','選項一'],
 optionB:['選項b','b選項','b','答案b','optionb','choiceb','option2','選項2','選項二'],
 optionC:['選項c','c選項','c','答案c','optionc','choicec','option3','選項3','選項三'],
 answer:['正確答案','答案','正解','正確選項','答案索引','answer','correctanswer','correctchoice'],
 explanation:['解析','解釋','答案解析','說明','explanation','rationale'],
 source:['來源','資料來源','參考來源','參考資料','source','reference'],
 category:['分類','類別','主題','category','topic'],
 sourceUrl:['來源網址','來源url','來源連結','網址','連結','sourceurl','sourcelink','url']
};
const byHeader=new Map(Object.entries(aliases).flatMap(([key,keys])=>keys.map(k=>[headerKey(k),key])));
const mandatory=['question','optionA','optionB','answer','explanation','source'];

function parseAnswer(value,options){
 const v=String(value??'').trim().normalize('NFKC');
 let answer=-1;
 if(/^[ABC]$/i.test(v))answer=v.toUpperCase().charCodeAt(0)-65;
 else if(/^[123]$/.test(v))answer=Number(v)-1;
 else answer=options.findIndex(opt=>opt===v);
 return answer;
}

function parseRows(rows){
 const first=rows.findIndex((r,i)=>i<25&&mandatory.every(key=>r.values.some(v=>byHeader.get(headerKey(v))===key)));
 if(first<0)throw new Error('找不到題庫欄位：題目、選項 A、選項 B、正確答案、解析、來源');
 const header=rows[first],cols=new Map();
 for(let i=0;i<header.values.length;i++){
  const key=byHeader.get(headerKey(header.values[i]));
  if(key){if(cols.has(key))throw new Error('Excel 第 '+header.number+' 列有重複題庫欄位');cols.set(key,i)}
 }
 const questions=[],lineNumbers=[];
 for(const row of rows.slice(first+1)){
  const get=key=>cols.has(key)?String(row.values[cols.get(key)]||'').trim():'';
  if([...cols.keys()].every(key=>!get(key)&&!row.invalid.has(cols.get(key))))continue;
  if([...cols.values()].some(idx=>row.invalid.has(idx)))throw new Error('Excel 第 '+row.number+' 列含公式或錯誤值，請改填純文字');
  const options=[get('optionA'),get('optionB')];if(get('optionC'))options.push(get('optionC'));
  const q={question:get('question'),options,answer:parseAnswer(get('answer'),options),explanation:get('explanation'),source:get('source')};
  const cat=get('category');if(cat)q.category=cat;
  const url=get('sourceUrl');if(url){try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||url.length>1000)throw new Error();q.sourceUrl=url}catch{throw new Error('Excel 第 '+row.number+' 列來源網址須為有效 HTTPS 網址')}}
  questions.push(q);lineNumbers.push(row.number);
 }
 if(questions.length<rules.rounds||questions.length>500)throw new Error('題庫須包含 8～500 題');
 try{return validateBank({questions})}catch(error){
  const hit=String(error.message).match(/第\s+(\d+)\s+題/),line=hit?lineNumbers[Number(hit[1])-1]:null;
  if(line!==null&&line!==undefined)throw new Error('Excel 第 '+line+' 列格式不符：請確認必填欄位、2–3 個不重複選項、正確答案與文字長度');
  throw error;
 }
}

export async function importExcelBank(input){
 if(!input)throw zipErr();
 if(input.size>excelMaxBytes)throw tooBig();
 const bytes=asBytes(input)??asBytes(await input.arrayBuffer?.());
 return parseRows(await worksheet(openZip(bytes)));
}

export function excelTemplateBytes(){
 return Uint8Array.from(atob(excelTemplateBase64),c=>c.charCodeAt(0));
}
export function downloadExcelTemplate(){
 const url=URL.createObjectURL(new Blob([excelTemplateBytes()],{type:excelMime}));
 const a=document.createElement('a');a.href=url;a.download=excelTemplateFilename;
 document.body.appendChild(a);a.click();a.remove();
 // Mobile Safari needs a short delay before URL revocation.
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
