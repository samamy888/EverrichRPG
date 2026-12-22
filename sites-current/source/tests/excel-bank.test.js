import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {importExcelBank,excelTemplateBytes,excelMime,excelTemplateFilename,excelMaxBytes} from '../public/portal/excel-bank.mjs';

function crc(bytes){
 let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}
 return (c^0xffffffff)>>>0;
}
function zip(files,method=0){
 const payload=[],entries=[];let offset=0;
 for(const [path,xml] of Object.entries(files)){
  const name=Buffer.from(path),data=Buffer.from(xml),packed=method===8?deflateRawSync(data):data;
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(method,8);h.writeUInt32LE(crc(data),14);h.writeUInt32LE(packed.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(name.length,26);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(method,10);c.writeUInt32LE(crc(data),16);c.writeUInt32LE(packed.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(name.length,28);c.writeUInt32LE(offset,42);
  payload.push(h,name,packed);entries.push(c,name);offset+=h.length+name.length+packed.length;
 }
 const e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(Object.keys(files).length,8);e.writeUInt16LE(Object.keys(files).length,10);e.writeUInt32LE(entries.reduce((a,b)=>a+b.length,0),12);e.writeUInt32LE(offset,16);
 return Buffer.concat([...payload,...entries,e]);
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const letters='ABCDEFGHI';
const cell=(ref,value)=>'<s:c r="'+ref+'" t="inlineStr"><s:is><s:t>'+esc(value)+'</s:t></s:is></s:c>';
function fixture({method=0,edit=x=>x,rowsN=8,extra=()=>{},shared=false}={}){
 const headers=['Explanation','Option B','Question','Source URL','source','Correct Answer','Category','Option A','Option C'];
 let strings=['第一段 & <第二段>','答案'];
 const renderRow=(n,arr)=>'<s:row r="'+n+'">'+arr.map((v,i)=>typeof v==='object'&&v?.s!==undefined?'<s:c r="'+letters[i]+n+'" t="s"><s:v>'+v.s+'</s:v></s:c>':cell(letters[i]+n,v)).join('')+'</s:row>';
 const content=[renderRow(1,['題庫示範']),renderRow(3,headers)];
 for(let i=0;i<rowsN;i++){
  const record=['理由','不正確','測試 '+(i+1),'https://example.org/source','來源','A','測試','正確',''];
  if(i===0&&shared){record[2]={s:0};record[7]={s:1}}
  if(i===1){record[8]='第三項';record[5]='C'}
  if(i===2)record[5]='2';
  content.push(edit(renderRow(i+5,record),i));
 }
 extra(content);
 const files={
  'xl/workbook.xml':'<w:workbook xmlns:w="x" xmlns:r="r"><w:sheets><w:sheet name="說明" sheetId="1" r:id="rId1" state="hidden"/><w:sheet name="Questions" sheetId="2" r:id="rId2"/></w:sheets></w:workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="/xl/worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>',
  'xl/worksheets/sheet2.xml':'<s:worksheet xmlns:s="x"><s:sheetData>'+content.join('')+'</s:sheetData></s:worksheet>'
 };
 if(shared)files['xl/sharedStrings.xml']='<s:sst xmlns:s="x"><s:si><s:r><s:t>第一段 &amp; </s:t></s:r><s:r><s:t>&lt;第二段&gt;</s:t></s:r></s:si><s:si><s:t>答案</s:t></s:si></s:sst>';
 return zip(files,method);
}
test('downloadable authored .xlsx is valid and contains eight playable rows including a two-choice question',async()=>{
 assert.equal(excelMime,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
 assert.match(excelTemplateFilename,/\.xlsx$/);
 const file=new Blob([excelTemplateBytes()],{type:excelMime});
 const data=await importExcelBank(file);
 assert.equal(data.length,8);assert.deepEqual(data[0].options,['EVER RICH','EVA AIR']);
 assert.equal(data[0].answer,0);assert.equal(data[1].answer,1);assert.equal(data[2].answer,2);
});
test('standard XLSX parts, reorganized headers, shared rich strings, deflate ZIP and 1-index numeric answers',async()=>{
 const data=await importExcelBank(fixture({method:8,shared:true}));
 assert.equal(data.length,8);assert.equal(data[0].question,'第一段 & <第二段>');assert.equal(data[0].options[0],'答案');assert.equal(data[0].sourceUrl,'https://example.org/source');
 assert.equal(data[1].answer,2);assert.equal(data[1].options.length,3);assert.equal(data[2].answer,1);
});
test('trailing blank Excel rows are ignored; wrong values indicate actual Excel row',async()=>{
 assert.equal((await importExcelBank(fixture({extra:r=>r.push('<s:row r="70">'+cell('A70','')+'</s:row>')}))).length,8);
 await assert.rejects(importExcelBank(fixture({edit:(s,i)=>i===0?s.replace('>A</s:t>','>C</s:t>'):s})),/Excel 第 5 列格式不符/);
});
test('spreadsheets with formula cells are rejected rather than executing formulas or accepting cached results',async()=>{
 await assert.rejects(importExcelBank(fixture({edit:(s,i)=>i===3?s.replace('<s:c r="F8" t="inlineStr"><s:is><s:t>A</s:t></s:is></s:c>','<s:c r="F8"><s:f>1+1</s:f><s:v>2</s:v></s:c>'):s})),/Excel 第 8 列含公式/);
});
test('invalid URL/too few and too many questions/malformed spreadsheet rejected',async()=>{
 await assert.rejects(importExcelBank(fixture({edit:(s,i)=>i===0?s.replace('https://example.org/source','http://example.org'):s})),/Excel 第 5 列來源網址/);
 await assert.rejects(importExcelBank(fixture({rowsN:7})),/8～500 題/);
 await assert.rejects(importExcelBank(fixture({rowsN:501})),/8～500 題/);
 await assert.rejects(importExcelBank(new Uint8Array(40)),/不是有效的 Excel/);
 await assert.rejects(importExcelBank(new Blob([new Uint8Array(excelMaxBytes+1)])),/Excel 檔案過大/);
 const damaged=excelTemplateBytes();damaged[0]^=255;
 await assert.rejects(importExcelBank(damaged));
});
