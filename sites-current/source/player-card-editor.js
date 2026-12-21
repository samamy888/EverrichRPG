export const signatureLimit=60;
export const cleanSignatureInput=value=>String(value??'').trim().replace(/\s+/gu,' ');
export const signatureLength=value=>[...cleanSignatureInput(value)].length;

export function renderPlayerCardEditor(doc,{name,portrait,load,save,copy=uid=>doc.defaultView.navigator.clipboard.writeText(uid),isActive=()=>true}){
 const el=(tag,cls,copy)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(copy!==undefined)n.textContent=copy;return n;};
 const form=el('form','player-card-editor starter-content');
 const profile=el('div','player-card-editor-profile');
 const avatar=el('img','player-card-editor-portrait');avatar.alt='';avatar.src=portrait;
 const identity=el('div','player-card-editor-identity');
 identity.append(el('strong','player-card-editor-name',name),el('span','player-card-editor-note','附近玩家與你互動時會看到這張名片'));
 profile.append(avatar,identity);
 const uidRow=el('div','player-card-editor-uid');
 const uidName=el('span','player-card-editor-caption','玩家 UID');
 const uid=el('code','player-card-editor-code','讀取中…');
 const uidDetails=el('div');uidDetails.append(uidName,uid);
 const copyButton=el('button','player-card-editor-copy','複製');copyButton.type='button';copyButton.disabled=true;copyButton.setAttribute('aria-label','複製玩家 UID');
 uidRow.append(uidDetails,copyButton);
 const signatureBlock=el('div','player-card-editor-signature');
 const head=el('div','player-card-editor-field-head');
 const label=el('label',null,'個性簽名');label.htmlFor='playerSignature';
 const count=el('span','player-card-editor-count','0／'+signatureLimit);
 head.append(label,count);
 const field=el('textarea');field.id='playerSignature';field.rows=3;field.maxLength=160;field.disabled=true;
 field.placeholder='寫一句想讓其他玩家看到的話';
 const hint=el('p','player-card-editor-note','留空儲存會恢復預設簽名');
 hint.id='playerSignatureHint';field.setAttribute('aria-describedby',hint.id);
 signatureBlock.append(head,field,hint);
 const row=el('div','player-card-editor-save');
 const status=el('p','player-card-editor-status');status.setAttribute('role','status');
 const saveButton=el('button',null,'儲存簽名');saveButton.type='submit';saveButton.disabled=true;
 row.append(status,saveButton);
 form.append(profile,uidRow,signatureBlock,row);
 let playerUid='',loaded=false,busy=false;
 const active=()=>form.isConnected&&isActive();
 function update(){
  const n=signatureLength(field.value);
  count.textContent=n+'／'+signatureLimit;
  count.classList.toggle('player-card-editor-over',n>signatureLimit);
  saveButton.disabled=!loaded||busy||n>signatureLimit;
 }
 field.addEventListener('input',()=>{status.textContent='';update();});
 copyButton.addEventListener('click',async()=>{
  if(!playerUid||!active())return;
  try{await copy(playerUid);if(active())status.textContent='已複製 UID';}
  catch{if(active())status.textContent='無法自動複製，可以選取 UID 手動複製';}
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(saveButton.disabled||!active())return;
  busy=true;field.readOnly=true;update();status.textContent='儲存中…';
  try{
   const result=await save(cleanSignatureInput(field.value));
   if(active()){field.value=result.signature;status.textContent='簽名已儲存';}
  }catch(error){if(active())status.textContent=error.code==='invalid_signature'?'請輸入 60 字以內的文字':'沒有儲存成功，請再試一次';}
  finally{busy=false;field.readOnly=false;if(active())update();}
 });
 form.load=async()=>{
  try{
   const data=await load();
   if(!active())return;
   playerUid=data.uid;uid.textContent=playerUid;copyButton.disabled=!playerUid;
   field.value=data.signature;field.disabled=false;loaded=true;update();
  }catch{if(active()){uid.textContent='暫時無法讀取';status.textContent='回選單再打開一次試試';}}
 };
 return form;
}
